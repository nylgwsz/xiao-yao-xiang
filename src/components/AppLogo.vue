<script setup lang="ts">
withDefaults(
  defineProps<{
    size?: number
  }>(),
  { size: 36 },
)
</script>

<template>
  <svg
    class="app-logo"
    :width="size"
    :height="size"
    viewBox="0 0 64 64"
    role="img"
    aria-label="小药箱"
  >
    <defs>
      <linearGradient id="logoBox" x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
        <stop stop-color="#2f9a6d" />
        <stop offset="1" stop-color="#1a6b4a" />
      </linearGradient>
      <linearGradient id="logoLid" x1="14" y1="10" x2="50" y2="24" gradientUnits="userSpaceOnUse">
        <stop stop-color="#3cb07d" />
        <stop offset="1" stop-color="#20865c" />
      </linearGradient>
    </defs>

    <!-- 药箱主体 -->
    <rect x="10" y="18" width="44" height="36" rx="10" fill="url(#logoBox)" />
    <rect x="10" y="18" width="44" height="12" rx="10" fill="url(#logoLid)" />
    <rect x="10" y="24" width="44" height="6" fill="#1a6b4a" opacity="0.18" />

    <!-- 提手 -->
    <path
      d="M24 18V14.5C24 12 26 10 28.5 10h7C38 10 40 12 40 14.5V18"
      fill="none"
      stroke="#146343"
      stroke-width="3"
      stroke-linecap="round"
    />

    <!-- 十字 -->
    <rect x="29" y="30" width="6" height="18" rx="2" fill="#fff" />
    <rect x="23" y="36" width="18" height="6" rx="2" fill="#fff" />
  </svg>
</template>

<style scoped>
.app-logo {
  display: block;
  flex-shrink: 0;
  filter: drop-shadow(0 8px 14px rgba(26, 107, 74, 0.24));
}
</style>
