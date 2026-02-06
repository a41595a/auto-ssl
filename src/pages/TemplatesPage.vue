<template>
  <div class="p-8">
    <!-- 顶部操作栏 -->
    <div class="mb-8 flex items-center">
      <button
        @click="showCreateModal = true"
        class="flex items-center rounded-lg bg-[#2563eb] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:ring-offset-1"
      >
        <svg class="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 4v16m8-8H4"
          />
        </svg>
        创建模板
      </button>
    </div>

    <!-- 模板列表 -->
    <div v-if="templates.length > 0" class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <div
        v-for="template in templates"
        :key="template.id"
        class="group overflow-hidden rounded-lg border border-[#e5e5e5] bg-white shadow-sm transition-shadow hover:shadow-md"
      >
        <!-- 模板封面 -->
        <div class="relative h-40 bg-gray-100 cursor-pointer" @click="useTemplate(template)">
          <div class="flex h-full items-center justify-center">
            <svg class="h-20 w-20 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.5"
                d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"
              />
            </svg>
          </div>
          <!-- 悬停遮罩 -->
          <div class="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
            <span class="text-sm font-medium text-white">点击使用</span>
          </div>
        </div>

        <!-- 模板名称 -->
        <div class="p-4">
          <h3 class="truncate text-base font-semibold text-[#1a1a1a]">
            {{ template.name }}
          </h3>
        </div>

        <!-- 操作按钮 -->
        <div class="flex border-t border-[#e5e5e5]">
          <button
            @click="useTemplate(template)"
            class="flex flex-1 items-center justify-center px-4 py-2.5 text-sm text-[#2563eb] transition-colors hover:bg-blue-50"
          >
            使用
          </button>
          <button
            @click="editTemplate(template)"
            class="flex flex-1 items-center justify-center border-l border-[#e5e5e5] px-4 py-2.5 text-sm text-gray-600 transition-colors hover:bg-gray-50"
          >
            修改
          </button>
          <button
            @click="deleteTemplate(template.id)"
            class="flex flex-1 items-center justify-center border-l border-[#e5e5e5] px-4 py-2.5 text-sm text-red-600 transition-colors hover:bg-red-50"
          >
            删除
          </button>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div
      v-else
      class="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#e5e5e5] py-16"
    >
      <svg class="mb-4 h-16 w-16 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="1.5"
          d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
        />
      </svg>
      <p class="text-sm text-gray-600">
        暂无模板，点击"创建模板"开始
      </p>
    </div>

    <!-- 创建/编辑模板弹窗 -->
    <div
      v-if="showCreateModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
    >
      <div class="w-full max-w-lg rounded-lg bg-white p-6 shadow-lg">
        <div class="mb-6 flex items-center justify-between">
          <h2 class="text-xl font-semibold text-[#1a1a1a]">
            {{ editingTemplate ? '编辑模板' : '创建模板' }}
          </h2>
          <button
            @click="closeModal"
            class="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <form @submit.prevent="handleSubmit">
          <div class="space-y-4">
            <div>
              <label class="mb-2 block text-sm font-medium text-[#1a1a1a]">
                模板名称 <span class="text-red-500">*</span>
              </label>
              <input
                v-model="formData.name"
                type="text"
                required
                placeholder="输入模板名称"
                class="w-full rounded-lg border border-[#e5e5e5] px-4 py-2.5 text-sm focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/20"
              />
            </div>
          </div>

          <div class="mt-6 flex justify-end space-x-3">
            <button
              type="button"
              @click="closeModal"
              class="rounded-lg border border-[#e5e5e5] bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
            >
              取消
            </button>
            <button
              type="submit"
              class="rounded-lg bg-[#2563eb] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1d4ed8]"
            >
              {{ editingTemplate ? '保存' : '创建' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";

interface Template {
  id: string;
  name: string;
}

const templates = ref<Template[]>([
  { id: "1", name: "活动海报模板" },
  { id: "2", name: "社交媒体封面" },
  { id: "3", name: "产品介绍模板" },
  { id: "4", name: "节日祝福模板" },
  { id: "5", name: "营销活动模板" },
  { id: "6", name: "品牌宣传模板" },
]);

const showCreateModal = ref(false);
const editingTemplate = ref<Template | null>(null);
const formData = ref({
  name: "",
});

// 使用模板
function useTemplate(template: Template) {
  alert(`使用模板：${template.name}`);
}

// 编辑模板
function editTemplate(template: Template) {
  editingTemplate.value = template;
  formData.value.name = template.name;
  showCreateModal.value = true;
}

// 删除模板
function deleteTemplate(id: string) {
  if (confirm("确定要删除这个模板吗？")) {
    templates.value = templates.value.filter((t) => t.id !== id);
  }
}

// 关闭弹窗
function closeModal() {
  showCreateModal.value = false;
  editingTemplate.value = null;
  formData.value.name = "";
}

// 提交表单
function handleSubmit() {
  if (editingTemplate.value) {
    // 编辑模板
    const index = templates.value.findIndex((t) => t.id === editingTemplate.value!.id);
    if (index !== -1 && templates.value[index]) {
      templates.value[index]!.name = formData.value.name;
    }
  } else {
    // 创建新模板
    const newTemplate: Template = {
      id: Date.now().toString(),
      name: formData.value.name,
    };
    templates.value.unshift(newTemplate);
  }

  closeModal();
}
</script>
