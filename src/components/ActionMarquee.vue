<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps<{
  text: string
}>()

const viewportRef = ref<HTMLElement | null>(null)
const groupRef = ref<HTMLElement | null>(null)
const trackRef = ref<HTMLElement | null>(null)
const durationSec = ref(16)
const runToken = ref(0)

let resizeObserver: ResizeObserver | null = null

async function measureAndRestart() {
  await nextTick()
  const group = groupRef.value
  const viewport = viewportRef.value
  const track = trackRef.value
  if (!group || !viewport || !track) return

  const groupWidth = group.scrollWidth
  const viewWidth = viewport.clientWidth
  const distance = Math.max(groupWidth, viewWidth)
  durationSec.value = Math.max(10, distance / 40)

  // 强制重启动画，避免仍停留在旧位移
  runToken.value += 1
  track.style.animation = 'none'
  // 触发回流
  void track.offsetWidth
  track.style.animation = ''
}

onMounted(() => {
  void measureAndRestart()
  resizeObserver = new ResizeObserver(() => {
    void measureAndRestart()
  })
  if (viewportRef.value) resizeObserver.observe(viewportRef.value)
  if (groupRef.value) resizeObserver.observe(groupRef.value)
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
})

watch(
  () => props.text,
  () => {
    void measureAndRestart()
  },
)
</script>

<template>
  <div ref="viewportRef" class="marquee-viewport">
    <div
      ref="trackRef"
      class="marquee-track"
      :key="runToken"
      :style="{ animationDuration: `${durationSec}s` }"
    >
      <div ref="groupRef" class="marquee-group">
        <span class="marquee-text">{{ text }}</span>
      </div>
      <div class="marquee-group" aria-hidden="true">
        <span class="marquee-text">{{ text }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.marquee-viewport {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  mask-image: linear-gradient(90deg, transparent, #000 8px, #000 calc(100% - 8px), transparent);
}

.marquee-track {
  display: flex;
  width: max-content;
  will-change: transform;
  backface-visibility: hidden;
  animation-name: marquee-loop;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}

.marquee-group {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  padding-right: 48px;
  box-sizing: content-box;
}

.marquee-text {
  color: var(--brand);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
  white-space: nowrap;
}

@keyframes marquee-loop {
  from {
    transform: translate3d(0, 0, 0);
  }
  to {
    transform: translate3d(-50%, 0, 0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .marquee-track {
    animation: none;
  }

  .marquee-group[aria-hidden='true'] {
    display: none;
  }

  .marquee-group {
    padding-right: 0;
  }
}
</style>
