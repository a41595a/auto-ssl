<template>
  <div class="flex min-h-screen bg-[#fafafa]">
    <!-- 侧边栏 -->
    <aside
      class="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-[#e5e5e5] bg-white transition-transform lg:translate-x-0"
      :class="{ '-translate-x-full': !isSidebarOpen }"
    >
      <!-- Logo区域 -->
      <div class="border-b border-[#e5e5e5] px-6 py-4">
        <RouterLink to="/templates" class="flex items-center">
          <div class="flex h-8 w-8 items-center justify-center rounded bg-[#1a1a1a]">
            <svg
              class="h-5 w-5 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
              />
            </svg>
          </div>
          <span class="ml-3 text-lg font-semibold text-[#1a1a1a]">
            管理后台
          </span>
        </RouterLink>
      </div>

      <!-- 导航菜单 -->
      <nav class="flex-1 overflow-y-auto px-4 py-4">
        <ul class="space-y-1">
          <li v-for="item in menuItems" :key="item.path">
            <RouterLink
              :to="item.path"
              class="flex items-center rounded-lg px-4 py-3 text-sm font-medium transition-colors"
              :class="
                $route.path === item.path
                  ? 'bg-[#1a1a1a] text-white'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-[#1a1a1a]'
              "
              @click="isSidebarOpen = false"
            >
              <component :is="item.icon" class="h-5 w-5" />
              <span class="ml-3">{{ item.name }}</span>
            </RouterLink>
          </li>
        </ul>
      </nav>

      <!-- 底部用户信息区域 -->
      <div class="border-t border-[#e5e5e5] p-4">
        <div class="rounded-lg bg-gray-50 p-4">
          <div class="flex items-center">
            <!-- 用户头像 -->
            <div
              class="flex h-10 w-10 items-center justify-center rounded-full bg-[#2563eb] text-white"
            >
              <template v-if="userAvatar">
                <img
                  :src="userAvatar"
                  alt="头像"
                  class="h-full w-full rounded-full object-cover"
                />
              </template>
              <template v-else>
                <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </template>
            </div>
            <div class="ml-3 min-w-0 flex-1">
              <p class="truncate text-sm font-medium text-[#1a1a1a]">
                {{ userDisplayName }}
              </p>
              <p 
                class="truncate text-xs"
                :class="isVip ? 'text-amber-600 font-medium' : 'text-gray-500'"
              >
                {{ userTypeText }}
              </p>
              <p v-if="isVip && vipExpiryDate" class="truncate text-xs text-gray-400">
                到期: {{ vipExpiryDate }}
              </p>
            </div>
          </div>

          <!-- 退出登录按钮 -->
          <button
            @click="handleLogout"
            :disabled="isLoggingOut"
            class="mt-3 flex w-full items-center justify-center rounded-lg border border-[#e5e5e5] bg-white px-4 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 hover:text-[#dc2626] focus:outline-none focus:ring-2 focus:ring-[#dc2626] focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg
              v-if="isLoggingOut"
              class="mr-2 h-4 w-4 animate-spin"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
              />
              <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <svg
              v-else
              class="mr-2 h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
            {{ isLoggingOut ? "退出中..." : "退出登录" }}
          </button>
        </div>
      </div>
    </aside>

    <!-- 遮罩层（移动端） -->
    <div
      v-if="isSidebarOpen"
      class="fixed inset-0 z-30 bg-black/50 lg:hidden"
      @click="isSidebarOpen = false"
    />

    <!-- 主内容区域 -->
    <div class="flex flex-1 flex-col lg:ml-64">
      <!-- 顶部导航栏 -->
      <header class="sticky top-0 z-20 border-b border-[#e5e5e5] bg-white px-4 py-3 lg:px-8">
        <div class="flex items-center justify-between">
          <!-- 移动端菜单按钮 -->
          <button
            @click="isSidebarOpen = !isSidebarOpen"
            class="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
          >
            <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>

          <!-- 面包屑导航 -->
          <nav class="hidden items-center text-sm text-gray-500 lg:flex">
            <RouterLink to="/templates" class="hover:text-[#1a1a1a]">首页</RouterLink>
            <svg class="mx-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 5l7 7-7 7"
              />
            </svg>
            <span class="text-[#1a1a1a]">{{ currentPageName }}</span>
          </nav>

          <!-- 右侧操作区 -->
          <div class="flex items-center space-x-4">
            <button class="rounded-lg p-2 text-gray-600 hover:bg-gray-100">
              <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <!-- 页面内容 -->
      <main class="flex-1 overflow-auto">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, h } from "vue";
import { useRouter, useRoute, RouterView } from "vue-router";
import { useAuth } from "../composables/useAuth";

const router = useRouter();
const route = useRoute();
const { userDisplayName, userAvatar, logout, currentUser } = useAuth();

// 管理员用户ID（只有这个用户能看到兑换码管理）
const ADMIN_USER_ID = '21e9ea52698995e60000a00f3f6edeb0';

const isSidebarOpen = ref(false);
const isLoggingOut = ref(false);

// 用户类型相关计算属性
const userRights = computed(() => {
  return currentUser.value?.rights || {};
});

const isVip = computed(() => {
  return userRights.value.vipType === 1;
});

const userTypeText = computed(() => {
  return userRights.value.rightName || "普通用户";
});

const vipExpiryDate = computed(() => {
  const expireTime = userRights.value.expireTime;
  if (!expireTime) return null;
  return new Date(expireTime).toLocaleDateString('zh-CN');
});

// 图标组件

const UsersIcon = () =>
  h(
    "svg",
    { fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" },
    [
      h("path", {
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "stroke-width": "2",
        d: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z",
      }),
    ],
  );

const SettingsIcon = () =>
  h(
    "svg",
    { fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" },
    [
      h("path", {
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "stroke-width": "2",
        d: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z",
      }),
      h("path", {
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "stroke-width": "2",
        d: "M15 12a3 3 0 11-6 0 3 3 0 016 0z",
      }),
    ],
  );

const ShieldIcon = () =>
  h(
    "svg",
    { fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" },
    [
      h("path", {
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "stroke-width": "2",
        d: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
      }),
    ],
  );

const CloudIcon = () =>
  h(
    "svg",
    { fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" },
    [
      h("path", {
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "stroke-width": "2",
        d: "M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z",
      }),
    ],
  );

const GiftIcon = () =>
  h(
    "svg",
    { fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" },
    [
      h("path", {
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "stroke-width": "2",
        d: "M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7",
      }),
    ],
  );

// 是否是管理员
const isAdmin = computed(() => {
  return currentUser.value?._id === ADMIN_USER_ID;
});

// 菜单项（根据权限动态显示）
const menuItems = computed(() => {
  const items = [
    { name: "证书管理", path: "/templates", icon: ShieldIcon },
    { name: "域名服务商配置", path: "/materials", icon: CloudIcon },
  ];
  
  // 只有管理员才显示兑换码管理
  if (isAdmin.value) {
    items.push({ name: "兑换码管理", path: "/exchange", icon: GiftIcon });
  }
  
  return items;
});

const currentPageName = computed(() => {
  const item = menuItems.value.find((item) => item.path === route.path);
  return item?.name || "首页";
});

async function handleLogout() {
  if (isLoggingOut.value) return;
  isLoggingOut.value = true;

  try {
    const result = await logout();

    if (result.success) {
      // 使用 replace 而不是 push，避免浏览器历史记录问题
      await router.replace("/login");
    } else {
      alert(result.error || "退出失败");
    }
  } catch (error) {
    alert("退出失败，请稍后重试");
  } finally {
    isLoggingOut.value = false;
  }
}
</script>
