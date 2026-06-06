<template>
  <div>
    <HeroSlider />
    <HeroSection />
    <TrustBar />
    <div class="gradient-divider" />
    <HowItWorks />
    <FeaturesSection />
    <ConditionsSection />
    <ProcessSection />
    <TestimonialsSection />
    <PricingSection />
    <ContactSection />
  </div>
</template>

<script setup>
import HeroSlider          from '@/components/public/HeroSlider.vue'
import HeroSection         from '@/components/public/HeroSection.vue'
import TrustBar            from '@/components/public/TrustBar.vue'
import HowItWorks          from '@/components/public/HowItWorks.vue'
import FeaturesSection     from '@/components/public/FeaturesSection.vue'
import ConditionsSection   from '@/components/public/ConditionsSection.vue'
import ProcessSection      from '@/components/public/ProcessSection.vue'
import TestimonialsSection from '@/components/public/TestimonialsSection.vue'
import PricingSection      from '@/components/public/PricingSection.vue'
import ContactSection      from '@/components/public/ContactSection.vue'
import { useSeo, localBusinessSchema, organizationSchema, productSchema } from '@/composables/useSeo'

useSeo({
  title: 'کفی طبی سفارشی با هوش مصنوعی — اسکن پا از خانه',
  description: 'ارتوز® پیشگام ساخت کفی طبی سفارشی در ایران. اسکن سه‌بعدی پا با گوشی موبایل، تحلیل هوش مصنوعی و تحویل درب منزل در ۷۲ ساعت.',
  keywords: 'کفی طبی سفارشی, ساخت کفی پا, کفی ارتوپدی, اسکن پا, درد پا, صافی کف پا, پلانتار فاشیایتیس, کفی ورزشی, ارتوز',
  structuredData: [localBusinessSchema, organizationSchema, productSchema('کفی طبی سفارشی ارتوز®', 'کفی طبی سفارشی با اسکن سه‌بعدی پا', 8500000, 'ORTEZ-CUSTOM-001')],
})
</script>
