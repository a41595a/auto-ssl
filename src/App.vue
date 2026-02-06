<template>
  <div class="min-h-screen bg-[#fafafa]">
    <!-- 初始化加载状态 -->
    <div
      v-if="isInitializing"
      class="flex min-h-screen flex-col items-center justify-center"
    >
      <div class="relative">
        <div
          class="h-12 w-12 animate-spin rounded-full border-4 border-[#e5e5e5] border-t-[#2563eb]"
        ></div>
      </div>
      <p class="mt-4 text-sm text-gray-500">加载中...</p>
    </div>

    <!-- 主应用内容 -->
    <template v-else>
      <RouterView />
    </template>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { RouterView } from "vue-router";
import { useAuth } from "./composables/useAuth";

const isInitializing = ref(true);
const { initAuth } = useAuth();

onMounted(async () => {
  try {
    await initAuth();
  } catch (error) {
    console.error("初始化认证失败:", error);
  } finally {
    isInitializing.value = false;
  }
});
</script>
