<template>
  <div class="p-8">
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-[#1a1a1a]">仪表盘</h1>
      <p class="mt-2 text-gray-600">欢迎使用管理后台</p>
    </div>

    <!-- 统计卡片 -->
    <div class="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      <div
        class="rounded-lg border border-[#e5e5e5] bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
      >
        <div class="flex items-center">
          <div class="rounded-lg bg-blue-100 p-3">
            <svg
              class="h-6 w-6 text-[#2563eb]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
              />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">总用户数</p>
            <p class="text-2xl font-semibold text-[#1a1a1a]">1,234</p>
          </div>
        </div>
      </div>

      <div
        class="rounded-lg border border-[#e5e5e5] bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
      >
        <div class="flex items-center">
          <div class="rounded-lg bg-green-100 p-3">
            <svg
              class="h-6 w-6 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">今日活跃</p>
            <p class="text-2xl font-semibold text-[#1a1a1a]">89</p>
          </div>
        </div>
      </div>

      <div
        class="rounded-lg border border-[#e5e5e5] bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
      >
        <div class="flex items-center">
          <div class="rounded-lg bg-yellow-100 p-3">
            <svg
              class="h-6 w-6 text-yellow-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">待处理任务</p>
            <p class="text-2xl font-semibold text-[#1a1a1a]">12</p>
          </div>
        </div>
      </div>

      <div
        class="rounded-lg border border-[#e5e5e5] bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
      >
        <div class="flex items-center">
          <div class="rounded-lg bg-purple-100 p-3">
            <svg
              class="h-6 w-6 text-purple-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">系统状态</p>
            <p class="text-lg font-semibold text-green-600">正常运行</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 最近活动 -->
    <div class="rounded-lg border border-[#e5e5e5] bg-white shadow-sm">
      <div class="border-b border-[#e5e5e5] px-6 py-4">
        <h2 class="text-lg font-semibold text-[#1a1a1a]">最近活动</h2>
      </div>
      <div class="p-6">
        <div class="space-y-4">
          <div
            v-for="(activity, index) in recentActivities"
            :key="index"
            class="flex items-center justify-between border-b border-gray-100 pb-4 last:border-0 last:pb-0"
          >
            <div class="flex items-center">
              <div
                class="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100"
              >
                <svg
                  class="h-5 w-5 text-gray-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </div>
              <div class="ml-4">
                <p class="text-sm font-medium text-[#1a1a1a]">
                  {{ activity.user }}
                </p>
                <p class="text-xs text-gray-500">{{ activity.action }}</p>
              </div>
            </div>
            <span class="text-xs text-gray-400">{{ activity.time }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";

const recentActivities = ref([
  { user: "管理员", action: "登录系统", time: "2分钟前" },
  { user: "系统", action: "自动备份完成", time: "1小时前" },
  { user: "管理员", action: "更新了系统设置", time: "3小时前" },
  { user: "系统", action: "检测到新版本可用", time: "昨天" },
]);
</script>
