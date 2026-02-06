<template>
  <div class="flex min-h-screen">
    <!-- 左侧标签栏 -->
    <aside class="w-64 flex-shrink-0 border-r border-[#e5e5e5] bg-white p-6">
      <h2 class="mb-6 text-lg font-semibold text-[#1a1a1a]">模板分类</h2>
      <div class="space-y-2">
        <button
          v-for="category in categories"
          :key="category.id"
          @click="currentCategory = category.id"
          class="flex w-full items-center rounded-lg px-4 py-3 text-sm font-medium transition-colors"
          :class="
            currentCategory === category.id
              ? 'bg-[#1a1a1a] text-white'
              : 'text-gray-600 hover:bg-gray-100 hover:text-[#1a1a1a]'
          "
        >
          <svg
            class="mr-3 h-5 w-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              :d="category.icon"
            />
          </svg>
          <span>{{ category.name }}</span>
          <span
            v-if="category.count > 0"
            class="ml-auto rounded-full bg-gray-200 px-2 py-0.5 text-xs"
            :class="
              currentCategory === category.id
                ? 'bg-white/20 text-white'
                : 'text-gray-600'
            "
          >
            {{ category.count }}
          </span>
        </button>
      </div>
    </aside>

    <!-- 右侧内容区域 -->
    <div class="flex-1 overflow-auto bg-[#fafafa] p-8">
      <!-- 顶部操作栏 -->
      <div class="mb-8 flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-semibold text-[#1a1a1a]">
            {{ currentCategoryName }}
          </h1>
          <p class="mt-1 text-sm text-gray-600">
            共 {{ filteredMaterials.length }} 个素材
          </p>
        </div>
        <button
          @click="showCreateModal = true"
          class="flex items-center rounded-lg bg-[#2563eb] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:ring-offset-1"
        >
          <svg class="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 4v16m8-8H4"
            />
          </svg>
          创建素材
        </button>
      </div>

      <!-- 素材列表 -->
      <div v-if="filteredMaterials.length > 0" class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <div
          v-for="material in filteredMaterials"
          :key="material.id"
          class="group overflow-hidden rounded-lg border border-[#e5e5e5] bg-white shadow-sm transition-all hover:shadow-lg hover:border-[#2563eb]/30"
        >
          <!-- 素材封面 -->
          <div class="relative h-48 bg-gray-100">
            <div class="flex h-full items-center justify-center">
              <svg
                class="h-16 w-16 text-gray-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.5"
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <!-- 悬停遮罩 -->
            <div class="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
              <button
                @click="previewMaterial(material)"
                class="rounded-lg bg-white/90 px-4 py-2 text-sm font-medium text-[#1a1a1a] transition-colors hover:bg-white"
              >
                预览
              </button>
            </div>
          </div>

          <!-- 素材信息 -->
          <div class="p-4">
            <div class="mb-2 flex items-start justify-between">
              <h3 class="flex-1 truncate text-base font-semibold text-[#1a1a1a]">
                {{ material.name }}
              </h3>
              <span
                class="ml-2 rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-[#2563eb]"
              >
                {{ material.type }}
              </span>
            </div>
            <p class="text-xs text-gray-500">
              {{ material.templateName }}
            </p>
            <p class="mt-1 text-xs text-gray-400">
              {{ material.size }}
            </p>
          </div>

          <!-- 操作按钮 -->
          <div class="flex border-t border-[#e5e5e5]">
            <button
              @click="downloadMaterial(material)"
              class="flex flex-1 items-center justify-center px-4 py-2.5 text-sm text-[#2563eb] transition-colors hover:bg-blue-50"
            >
              下载
            </button>
            <button
              @click="deleteMaterial(material.id)"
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
        class="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#e5e5e5] py-20"
      >
        <svg class="mb-4 h-20 w-20 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="1.5"
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
        <p class="text-base text-gray-600">
          暂无素材，点击"创建素材"开始添加
        </p>
      </div>
    </div>

    <!-- 创建素材弹窗 -->
    <div
      v-if="showCreateModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
    >
      <div class="w-full max-w-2xl rounded-lg bg-white p-8 shadow-2xl">
        <div class="mb-8 flex items-center justify-between">
          <h2 class="text-2xl font-semibold text-[#1a1a1a]">
            创建素材
          </h2>
          <button
            @click="closeModal"
            class="rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
          >
            <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <!-- 步骤指示器 -->
        <div class="mb-8 flex items-center justify-center">
          <div class="flex items-center">
            <div
              class="flex h-10 w-10 items-center justify-center rounded-full"
              :class="step >= 1 ? 'bg-[#2563eb] text-white' : 'bg-gray-200 text-gray-500'"
            >
              1
            </div>
            <div
              class="h-0.5 w-24"
              :class="step >= 2 ? 'bg-[#2563eb]' : 'bg-gray-200'"
            />
            <div
              class="flex h-10 w-10 items-center justify-center rounded-full"
              :class="step >= 2 ? 'bg-[#2563eb] text-white' : 'bg-gray-200 text-gray-500'"
            >
              2
            </div>
          </div>
        </div>

        <!-- 步骤1: 选择模板 -->
        <div v-if="step === 1" class="mb-8">
          <h3 class="mb-4 text-lg font-semibold text-[#1a1a1a]">
            选择模板
          </h3>
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <button
              v-for="template in templates"
              :key="template.id"
              @click="selectedTemplate = template"
              class="overflow-hidden rounded-lg border-2 border-[#e5e5e5] bg-white p-4 transition-all hover:border-[#2563eb]"
              :class="
                selectedTemplate?.id === template.id
                  ? 'border-[#2563eb] bg-blue-50'
                  : ''
              "
            >
              <div class="mb-3 h-32 bg-gray-100">
                <div class="flex h-full items-center justify-center">
                  <svg
                    class="h-12 w-12 text-gray-300"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1.5"
                      d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"
                    />
                  </svg>
                </div>
              </div>
              <p class="text-sm font-medium text-[#1a1a1a]">
                {{ template.name }}
              </p>
            </button>
          </div>
        </div>

        <!-- 步骤2: 上传素材 -->
        <div v-if="step === 2" class="mb-8">
          <h3 class="mb-4 text-lg font-semibold text-[#1a1a1a]">
            上传素材
          </h3>
          <div class="space-y-4">
            <div>
              <label class="mb-2 block text-sm font-medium text-[#1a1a1a]">
                已选模板
              </label>
              <div class="rounded-lg bg-blue-50 p-4">
                <p class="font-medium text-[#2563eb]">
                  {{ selectedTemplate?.name }}
                </p>
              </div>
            </div>
            <div>
              <label class="mb-2 block text-sm font-medium text-[#1a1a1a]">
                选择素材文件
              </label>
              <div class="flex items-center space-x-4">
                <button
                  @click="selectFolder"
                  class="flex flex-1 items-center justify-center rounded-lg border-2 border-dashed border-[#e5e5e5] bg-white p-8 transition-colors hover:border-[#2563eb] hover:bg-blue-50"
                >
                  <div class="flex flex-col items-center">
                    <svg class="mb-3 h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
                      />
                    </svg>
                    <p class="text-sm font-medium text-gray-600">
                      选择文件夹
                    </p>
                    <p class="mt-1 text-xs text-gray-400">
                      支持批量上传
                    </p>
                  </div>
                </button>
                <input
                  ref="folderInput"
                  type="file"
                  multiple
                  webkitdirectory
                  class="hidden"
                  @change="handleFolderSelect"
                />
              </div>
              <!-- 已选文件列表 -->
              <div
                v-if="selectedFiles.length > 0"
                class="mt-4 rounded-lg border border-[#e5e5e5] bg-white p-4"
              >
                <p class="mb-2 text-sm font-medium text-[#1a1a1a]">
                  已选择 {{ selectedFiles.length }} 个文件
                </p>
                <div class="max-h-48 space-y-2 overflow-y-auto">
                  <div
                    v-for="(file, index) in selectedFiles"
                    :key="index"
                    class="flex items-center justify-between rounded bg-gray-50 px-3 py-2"
                  >
                    <div class="flex items-center">
                      <svg class="mr-2 h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke-width="2"
                          d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                        />
                      </svg>
                      <span class="truncate text-sm text-[#1a1a1a]">
                        {{ file.name }}
                      </span>
                      <span class="ml-2 text-xs text-gray-400">
                        {{ formatFileSize(file.size) }}
                      </span>
                    </div>
                    <button
                      @click="removeFile(index)"
                      class="text-gray-400 hover:text-red-600"
                    >
                      <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke-width="2"
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 底部按钮 -->
        <div class="flex justify-end space-x-3">
          <button
            v-if="step === 1"
            @click="closeModal"
            class="rounded-lg border border-[#e5e5e5] bg-white px-6 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
          >
            取消
          </button>
          <button
            v-if="step === 1"
            @click="step = 2"
            :disabled="!selectedTemplate"
            class="rounded-lg bg-[#2563eb] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-50"
          >
            下一步
          </button>
          <button
            v-if="step === 2"
            @click="step = 1"
            class="rounded-lg border border-[#e5e5e5] bg-white px-6 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
          >
            上一步
          </button>
          <button
            v-if="step === 2"
            @click="handleSubmit"
            :disabled="selectedFiles.length === 0"
            class="rounded-lg bg-[#2563eb] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-50"
          >
            创建
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";

interface Template {
  id: string;
  name: string;
}

interface Material {
  id: string;
  name: string;
  templateId: string;
  templateName: string;
  type: string;
  size: string;
}

// 分类数据
const categories = ref([
  { id: "all", name: "全部素材", icon: "M4 6h16M4 10h16M4 14h16M4 18h16", count: 0 },
  { id: "poster", name: "活动海报", icon: "M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z", count: 5 },
  { id: "social", name: "社交媒体", icon: "M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z", count: 3 },
  { id: "product", name: "产品介绍", icon: "M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z", count: 2 },
  { id: "holiday", name: "节日祝福", icon: "M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z", count: 4 },
]);

// 模板数据
const templates = ref<Template[]>([
  { id: "1", name: "活动海报模板" },
  { id: "2", name: "社交媒体封面" },
  { id: "3", name: "产品介绍模板" },
  { id: "4", name: "节日祝福模板" },
  { id: "5", name: "营销活动模板" },
  { id: "6", name: "品牌宣传模板" },
]);

// 素材数据
const materials = ref<Material[]>([
  { id: "1", name: "活动背景图.png", templateId: "1", templateName: "活动海报模板", type: "图片", size: "2.5 MB" },
  { id: "2", name: "产品图标.svg", templateId: "3", templateName: "产品介绍模板", type: "矢量", size: "156 KB" },
  { id: "3", name: "节日装饰素材.png", templateId: "4", templateName: "节日祝福模板", type: "图片", size: "3.2 MB" },
  { id: "4", name: "营销文案.txt", templateId: "5", templateName: "营销活动模板", type: "文本", size: "24 KB" },
  { id: "5", name: "品牌Logo.ai", templateId: "6", templateName: "品牌宣传模板", type: "矢量", size: "4.8 MB" },
]);

const currentCategory = ref("all");
const showCreateModal = ref(false);
const step = ref(1);
const selectedTemplate = ref<Template | null>(null);
const selectedFiles = ref<File[]>([]);
const folderInput = ref<HTMLInputElement | null>(null);

// 当前分类名称
const currentCategoryName = computed(() => {
  const category = categories.value.find((c) => c.id === currentCategory.value);
  return category?.name || "全部素材";
});

// 过滤素材
const filteredMaterials = computed(() => {
  if (currentCategory.value === "all") {
    return materials.value;
  }
  return materials.value.filter((m) => m.templateId === currentCategory.value);
});

// 选择文件夹
function selectFolder() {
  folderInput.value?.click();
}

// 处理文件夹选择
function handleFolderSelect(event: Event) {
  const target = event.target as HTMLInputElement;
  if (target.files) {
    selectedFiles.value = Array.from(target.files);
  }
}

// 移除文件
function removeFile(index: number) {
  selectedFiles.value.splice(index, 1);
}

// 格式化文件大小
function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
}

// 预览素材
function previewMaterial(material: Material) {
  alert(`预览素材：${material.name}`);
}

// 下载素材
function downloadMaterial(material: Material) {
  alert(`下载素材：${material.name}`);
}

// 删除素材
function deleteMaterial(id: string) {
  if (confirm("确定要删除这个素材吗？")) {
    materials.value = materials.value.filter((m) => m.id !== id);
    // 更新分类计数
    categories.value.forEach((cat) => {
      if (cat.id === "all") {
        cat.count = materials.value.length;
      } else {
        cat.count = materials.value.filter((m) => m.templateId === cat.id).length;
      }
    });
  }
}

// 关闭弹窗
function closeModal() {
  showCreateModal.value = false;
  step.value = 1;
  selectedTemplate.value = null;
  selectedFiles.value = [];
  if (folderInput.value) {
    folderInput.value.value = "";
  }
}

// 提交表单
function handleSubmit() {
  if (!selectedTemplate.value || selectedFiles.value.length === 0) return;

  // 将文件添加到素材列表
  selectedFiles.value.forEach((file) => {
    const newMaterial: Material = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name: file.name,
      templateId: selectedTemplate.value!.id,
      templateName: selectedTemplate.value!.name,
      type: file.type.split("/")[1]?.toUpperCase() || "文件",
      size: formatFileSize(file.size),
    };
    materials.value.unshift(newMaterial);
  });

  // 更新分类计数
  categories.value.forEach((cat) => {
    if (cat.id === "all") {
      cat.count = materials.value.length;
    } else {
      cat.count = materials.value.filter((m) => m.templateId === cat.id).length;
    }
  });

  alert(`成功创建 ${selectedFiles.value.length} 个素材`);
  closeModal();
}
</script>
