# =============================================================
# Export-ArvandFunctions.ps1
# Extracts all functions & procedures from ArvandCGIS
# Excludes extension-owned (plugin) functions via pg_depend
# Generates two separate SQL files per schema (public / app)
# =============================================================

param(
    [string]$SrcHost     = "localhost",
    [string]$SrcDatabase = "ArvandCGIS",
    [string]$SrcUser     = "postgres",
    [string]$SrcPassword = "adminco"
)

$env:PGPASSWORD = $SrcPassword

# ---- verify psql is available ------------------------------------------------
$psqlCmd = Get-Command psql -ErrorAction SilentlyContinue
if (-not $psqlCmd) {
    Write-Error "psql not found in PATH. Add PostgreSQL bin directory to PATH and retry."
    exit 1
}

# ---- output folder -----------------------------------------------------------
$outputDir = "D:\DotNet.PRJ\gps-tracker\arvandgp\arvandGP\Migrations"
New-Item -ItemType Directory -Force -Path $outputDir | Out-Null
Write-Host "Output folder : $outputDir"
Write-Host "Connecting to $SrcDatabase @ $SrcHost as $SrcUser ..."
Write-Host ""

# ---- helper: export one schema -----------------------------------------------
function Export-Schema {
    param(
        [string]$Schema,
        [string]$OutFile
    )

    # Exclude functions owned by any extension (plugins) via pg_depend deptype='e'
    $query = @"
SELECT
    '-- [' || n.nspname || '] ' ||
    CASE p.prokind
        WHEN 'f' THEN 'FUNCTION'
        WHEN 'p' THEN 'PROCEDURE'
        ELSE 'ROUTINE'
    END || ' ' || p.proname || E'\n' ||
    pg_get_functiondef(p.oid) || E';\n'
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = '$Schema'
  AND p.prokind IN ('f', 'p')
  AND NOT EXISTS (
      SELECT 1
      FROM pg_depend d
      JOIN pg_extension e ON d.refobjid = e.oid
      WHERE d.objid = p.oid
        AND d.deptype = 'e'
  )
ORDER BY p.proname, p.oid;
"@

    $rows = & psql -h $SrcHost -U $SrcUser -d $SrcDatabase -t -A -c $query 2>&1

    if ($LASTEXITCODE -ne 0) {
        Write-Error "Failed to query schema [$Schema]:`n$($rows -join "`n")"
        return 0
    }

    $header = @"
-- ==============================================================
-- Schema  : $Schema
-- Source  : $SrcDatabase @ $SrcHost
-- Note    : Extension/plugin functions excluded
-- Generated: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')
-- ==============================================================

SET client_min_messages = WARNING;
SET search_path = $Schema, public;

"@

    $footer = @"

-- ==============================================================
-- End of schema: $Schema
-- ==============================================================
"@

    $header | Out-File $OutFile -Encoding UTF8
    $rows   | Out-File $OutFile -Append   -Encoding UTF8
    $footer | Out-File $OutFile -Append   -Encoding UTF8

    $count = ($rows | Where-Object { $_ -match '^CREATE\s+(OR\s+REPLACE\s+)?(FUNCTION|PROCEDURE)' }).Count
    return $count
}

# ---- export each schema ------------------------------------------------------
$schemas = @("public", "app")
$total   = 0

foreach ($schema in $schemas) {
    $outFile = "$outputDir\${schema}_functions.sql"
    $count   = Export-Schema -Schema $schema -OutFile $outFile
    $total  += $count
    Write-Host "  [$schema]  $count routines  ->  $outFile"
}

# ---- summary -----------------------------------------------------------------
Write-Host ""
Write-Host "Done. Total routines exported: $total"
Write-Host ""
Write-Host "To apply on the destination server:"
foreach ($schema in $schemas) {
    Write-Host "  psql -h <DEST_HOST> -U postgres -d $SrcDatabase -f `"$outputDir\${schema}_functions.sql`""
}
Write-Host ""
