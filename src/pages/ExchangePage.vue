<template>
  <div class="p-6">
    <!-- 标题栏 -->
    <div class="mb-6 flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-[#1a1a1a]">兑换码管理</h1>
        <p class="mt-1 text-sm text-gray-500">管理和生成会员兑换码</p>
      </div>
      <button
        @click="showCreateModal = true"
        class="flex items-center gap-2 rounded-xl bg-[#2563eb] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-600"
      >
        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 4v16m8-8H4"
          />
        </svg>
        生成兑换码
      </button>
    </div>

    <!-- 筛选栏 -->
    <div class="mb-4 flex items-center gap-4">
      <div class="flex items-center gap-2">
        <span class="text-sm text-gray-600">筛选：</span>
        <div class="inline-flex rounded-lg border border-[#e5e5e5] bg-white p-1">
          <button
            @click="usedFilter = 'all'"
            class="rounded-md px-3 py-1.5 text-sm font-medium transition-colors"
            :class="usedFilter === 'all' ? 'bg-[#2563eb] text-white' : 'text-gray-600 hover:bg-gray-50'"
          >
            全部
          </button>
          <button
            @click="usedFilter = 'unused'"
            class="rounded-md px-3 py-1.5 text-sm font-medium transition-colors"
            :class="usedFilter === 'unused' ? 'bg-[#2563eb] text-white' : 'text-gray-600 hover:bg-gray-50'"
          >
            未使用
          </button>
          <button
            @click="usedFilter = 'used'"
            class="rounded-md px-3 py-1.5 text-sm font-medium transition-colors"
            :class="usedFilter === 'used' ? 'bg-[#2563eb] text-white' : 'text-gray-600 hover:bg-gray-50'"
          >
            已使用
          </button>
        </div>
      </div>
      <div v-if="filteredCodes.length !== totalCount" class="text-sm text-gray-500">
        筛选后：{{ filteredCodes.length }} / {{ totalCount }} 条
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="isLoading" class="flex items-center justify-center py-12">
      <div class="flex flex-col items-center">
        <div class="h-8 w-8 animate-spin rounded-full border-4 border-[#e5e5e5] border-t-[#2563eb]"></div>
        <p class="mt-3 text-sm text-gray-500">加载中...</p>
      </div>
    </div>

    <!-- 兑换码列表 -->
    <div v-else-if="exchangeCodes.length > 0" class="rounded-xl border border-[#e5e5e5] bg-white">
      <table class="w-full">
        <thead>
          <tr class="border-b border-[#e5e5e5] bg-gray-50">
            <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600">兑换码</th>
            <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600">时长</th>
            <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600">状态</th>
            <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600">创建时间</th>
            <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600">使用时间</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(code, index) in paginatedCodes"
            :key="code._id"
            class="border-b border-[#e5e5e5] last:border-0 transition-colors hover:bg-gray-50"
          >
            <td class="px-4 py-3">
              <div class="flex items-center gap-2">
                <code class="rounded bg-gray-100 px-2 py-1 text-sm font-mono">{{ code.code }}</code>
                <button
                  @click="copyCode(code.code)"
                  class="text-gray-400 hover:text-[#2563eb]"
                  title="复制"
                >
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                    />
                  </svg>
                </button>
              </div>
            </td>
            <td class="px-4 py-3 text-sm text-gray-600">
              {{ formatDuration(code.duration) }}
            </td>
            <td class="px-4 py-3">
              <span
                class="inline-flex rounded-full px-2.5 py-1 text-xs font-medium"
                :class="getStatusClass(code.used)"
              >
                {{ getStatusText(code.used) }}
              </span>
            </td>
            <td class="px-4 py-3 text-sm text-gray-600">
              {{ formatDate(code.createdAt) }}
            </td>
            <td class="px-4 py-3 text-sm text-gray-600">
              {{ code.usedAt ? formatDate(code.usedAt) : '-' }}
            </td>
          </tr>
        </tbody>
      </table>

      <!-- 分页控件 -->
      <div class="flex items-center justify-between border-t border-[#e5e5e5] px-4 py-3">
        <div class="text-sm text-gray-500">
          共 {{ filteredCodes.length }} 条，第 {{ currentPage }} / {{ totalPages }} 页
        </div>
        <div class="flex items-center gap-2">
          <button
            @click="currentPage--"
            :disabled="currentPage <= 1"
            class="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e5e5e5] text-gray-600 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            v-for="page in visiblePages"
            :key="page"
            @click="currentPage = page"
            class="flex h-8 w-8 items-center justify-center rounded-lg text-sm font-medium transition-colors"
            :class="currentPage === page ? 'bg-[#2563eb] text-white' : 'border border-[#e5e5e5] text-gray-600 hover:bg-gray-50'"
          >
            {{ page }}
          </button>
          <button
            @click="currentPage++"
            :disabled="currentPage >= totalPages"
            class="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e5e5e5] text-gray-600 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
        <div class="flex items-center gap-2 text-sm text-gray-500">
          <span>每页</span>
          <select v-model="pageSize" class="rounded-lg border border-[#e5e5e5] px-2 py-1 text-sm">
            <option :value="10">10</option>
            <option :value="20">20</option>
            <option :value="50">50</option>
            <option :value="100">100</option>
          </select>
          <span>条</span>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div
      v-else
      class="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#e5e5e5] bg-white py-16"
    >
      <svg class="mb-4 h-16 w-16 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"
        />
      </svg>
      <p class="text-sm text-gray-500">暂无兑换码</p>
      <button
        @click="showCreateModal = true"
        class="mt-4 rounded-lg bg-[#2563eb] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600"
      >
        创建第一个兑换码
      </button>
    </div>

    <!-- 生成兑换码模态框 -->
    <CreateExchangeCodeModal
      :visible="showCreateModal"
      @close="showCreateModal = false"
      @success="handleCreateSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { db } from '../utils/cloudbase';
import CreateExchangeCodeModal from '../components/CreateExchangeCodeModal.vue';

interface ExchangeCode {
  _id: string;
  code: string;
  duration: number;
  used: boolean;
  createdAt: Date;
  usedAt?: Date;
}

const exchangeCodes = ref<ExchangeCode[]>([]);
const isLoading = ref(false);
const showCreateModal = ref(false);
const usedFilter = ref<'all' | 'unused' | 'used'>('all');

// 分页相关
const currentPage = ref(1);
const pageSize = ref(10);

// 总数量
const totalCount = computed(() => exchangeCodes.value.length);

// 筛选后的数据
const filteredCodes = computed(() => {
  if (usedFilter.value === 'all') {
    return exchangeCodes.value;
  } else if (usedFilter.value === 'unused') {
    return exchangeCodes.value.filter(code => !code.used);
  } else {
    return exchangeCodes.value.filter(code => code.used);
  }
});

// 总页数
const totalPages = computed(() => Math.ceil(filteredCodes.value.length / pageSize.value));

// 当前页的数据
const paginatedCodes = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return filteredCodes.value.slice(start, end);
});

// 可见的页码按钮
const visiblePages = computed(() => {
  const pages: number[] = [];
  const maxVisible = 5;
  let start = Math.max(1, currentPage.value - Math.floor(maxVisible / 2));
  let end = Math.min(totalPages.value, start + maxVisible - 1);
  
  if (end - start < maxVisible - 1) {
    start = Math.max(1, end - maxVisible + 1);
  }
  
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }
  return pages;
});

// 监听筛选条件变化，重置到第一页
watch(usedFilter, () => {
  currentPage.value = 1;
});

// 监听页码和每页数量变化
watch([currentPage, pageSize], () => {
  if (currentPage.value > totalPages.value && totalPages.value > 0) {
    currentPage.value = totalPages.value;
  }
});

// 加载兑换码列表
async function loadExchangeCodes() {
  isLoading.value = true;
  try {
    const collection = db.collection('exchange');
    const { data } = await collection.orderBy('createdAt', 'desc').get();
    exchangeCodes.value = data.map((item: any) => ({
      ...item,
      used: item.used || false, // 确保 used 是布尔值
      createdAt: new Date(item.createdAt),
      usedAt: item.usedAt ? new Date(item.usedAt) : undefined,
    }));
  } catch (error) {
    console.error('加载兑换码失败:', error);
  } finally {
    isLoading.value = false;
  }
}

// 格式化时长
function formatDuration(months: number) {
  if (months % 12 === 0) {
    return `${months / 12}年`;
  }
  return `${months}个月`;
}

// 格式化日期
function formatDate(date: Date) {
  return new Date(date).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// 获取状态样式
function getStatusClass(used: boolean) {
  return used
    ? 'bg-red-100 text-red-600'  // 已使用：红色
    : 'bg-green-100 text-green-600'; // 未使用：绿色
}

// 获取状态文本
function getStatusText(used: boolean) {
  return used ? '已使用' : '未使用';
}

// 复制兑换码
async function copyCode(code: string) {
  try {
    await navigator.clipboard.writeText(code);
    alert('兑换码已复制到剪贴板');
  } catch (error) {
    console.error('复制失败:', error);
  }
}

// 创建成功回调
function handleCreateSuccess() {
  showCreateModal.value = false;
  currentPage.value = 1; // 重置到第一页
  loadExchangeCodes();
}

// 页面加载时获取列表
onMounted(() => {
  loadExchangeCodes();
});
</script>
