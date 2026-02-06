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
            共 {{ filteredProjects.length }} 个项目
          </p>
        </div>
        <button
          @click="showCreateModal = true"
          class="flex items-center rounded-lg bg-[#8b5cf6] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#7c52d7] focus:outline-none focus:ring-2 focus:ring-[#8b5cf6] focus:ring-offset-1"
        >
          <svg class="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 4v16m8-8H4"
            />
          </svg>
          新建项目
        </button>
      </div>

      <!-- 视频项目列表 -->
      <div v-if="filteredProjects.length > 0" class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <div
          v-for="project in filteredProjects"
          :key="project.id"
          class="group overflow-hidden rounded-lg border border-[#e5e5e5] bg-white shadow-sm transition-all hover:shadow-lg hover:border-[#8b5cf6]/30"
        >
          <!-- 视频缩略图 -->
          <div class="relative h-48 bg-gray-100">
            <div class="flex h-full items-center justify-center">
              <svg class="h-20 w-20 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.5"
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
            </div>
            <!-- 时长标签 -->
            <span
              class="absolute bottom-2 right-2 rounded-full bg-black/70 px-2 py-0.5 text-xs text-white"
            >
              {{ project.duration }}
            </span>
            <!-- 状态标识 -->
            <span
              class="absolute top-2 left-2 rounded-full px-2 py-0.5 text-xs font-medium"
              :class="
                project.status === 'completed'
                  ? 'bg-green-100 text-green-700'
                  : project.status === 'editing'
                  ? 'bg-yellow-100 text-yellow-700'
                  : 'bg-gray-100 text-gray-700'
              "
            >
              {{ project.statusText }}
            </span>
            <!-- 悬停遮罩 -->
            <div class="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
              <button
                @click="playProject(project)"
                class="rounded-lg bg-white/90 px-4 py-2 text-sm font-medium text-[#1a1a1a] transition-colors hover:bg-white"
              >
                播放
              </button>
            </div>
          </div>

          <!-- 项目信息 -->
          <div class="p-4">
            <div class="mb-2 flex items-start justify-between">
              <h3 class="flex-1 truncate text-base font-semibold text-[#1a1a1a]">
                {{ project.name }}
              </h3>
              <span
                class="ml-2 rounded-full bg-purple-50 px-2 py-0.5 text-xs font-medium text-[#8b5cf6]"
              >
                {{ project.templateName }}
              </span>
            </div>
            <p class="text-xs text-gray-500">
              {{ project.materialCount }} 个素材
            </p>
            <p class="mt-1 text-xs text-gray-400">
              {{ project.updatedAt }}
            </p>
          </div>

          <!-- 操作按钮 -->
          <div class="flex border-t border-[#e5e5e5]">
            <button
              @click="editProject(project)"
              class="flex flex-1 items-center justify-center px-4 py-2.5 text-sm text-[#8b5cf6] transition-colors hover:bg-purple-50"
            >
              编辑
            </button>
            <button
              @click="deleteProject(project.id)"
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
            d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
          />
        </svg>
        <p class="text-base text-gray-600">
          暂无项目，点击"新建项目"开始创作
        </p>
      </div>
    </div>

    <!-- 创建项目弹窗 -->
    <div
      v-if="showCreateModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
    >
      <div class="w-full max-w-6xl rounded-lg bg-white shadow-2xl">
        <!-- 弹窗头部 -->
        <div class="flex items-center justify-between border-b border-[#e5e5e5] p-6">
          <h2 class="text-2xl font-semibold text-[#1a1a1a]">
            新建视频项目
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

        <!-- 弹窗内容 -->
        <div class="flex">
          <!-- 左侧：云素材分类和选择 -->
          <div class="w-72 flex-shrink-0 border-r border-[#e5e5e5] p-6">
            <h3 class="mb-4 text-lg font-semibold text-[#1a1a1a]">
              选择素材
            </h3>
            <!-- 分类标签 -->
            <div class="mb-4 space-y-1">
              <button
                v-for="cat in materialCategories"
                :key="cat.id"
                @click="currentMaterialCategory = cat.id"
                class="flex w-full items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors"
                :class="
                  currentMaterialCategory === cat.id
                    ? 'bg-[#1a1a1a] text-white'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-[#1a1a1a]'
                "
              >
                {{ cat.name }}
                <span
                  v-if="cat.count > 0"
                  class="ml-auto rounded-full bg-gray-200 px-2 py-0.5 text-xs"
                  :class="
                    currentMaterialCategory === cat.id
                      ? 'bg-white/20 text-white'
                      : 'text-gray-600'
                  "
                >
                  {{ cat.count }}
                </span>
              </button>
            </div>
            <!-- 已选素材列表 -->
            <div v-if="selectedMaterials.length > 0" class="mt-6">
              <p class="mb-3 text-sm font-semibold text-[#1a1a1a]">
                已选素材 ({{ selectedMaterials.length }})
              </p>
              <div class="max-h-48 space-y-2 overflow-y-auto">
                <div
                  v-for="(mat, index) in selectedMaterials"
                  :key="mat.id"
                  class="flex items-center justify-between rounded bg-gray-50 px-3 py-2"
                >
                  <div class="flex items-center flex-1">
                    <svg class="mr-2 h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                      />
                    </svg>
                    <span class="truncate text-sm text-[#1a1a1a]">
                      {{ mat.name }}
                    </span>
                  </div>
                  <button
                    @click="removeMaterial(index)"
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

          <!-- 右侧：素材网格 + 项目名称输入 -->
          <div class="flex-1 p-6">
            <!-- 素材网格 -->
            <div class="mb-6">
              <div class="mb-4 flex items-center justify-between">
                <h3 class="text-lg font-semibold text-[#1a1a1a]">
                  可用素材
                </h3>
                <button
                  v-if="selectedMaterials.length > 0"
                  @click="clearSelection"
                  class="text-sm text-gray-600 hover:text-red-600"
                >
                  清空选择
                </button>
              </div>
              <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div
                  v-for="material in filteredMaterials"
                  :key="material.id"
                  @click="toggleMaterial(material)"
                  class="overflow-hidden rounded-lg border-2 border-[#e5e5e5] bg-white p-3 transition-all cursor-pointer hover:border-[#8b5cf6]"
                  :class="
                    isMaterialSelected(material.id)
                      ? 'border-[#8b5cf6] bg-purple-50'
                      : ''
                  "
                >
                  <div class="flex h-24 items-center justify-center bg-gray-100">
                    <svg class="h-10 w-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="1.5"
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                  <div class="mt-2">
                    <p class="truncate text-sm font-medium text-[#1a1a1a]">
                      {{ material.name }}
                    </p>
                    <p class="mt-1 text-xs text-gray-400">
                      {{ material.size }}
                    </p>
                  </div>
                  <!-- 选中标记 -->
                  <div
                    v-if="isMaterialSelected(material.id)"
                    class="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#8b5cf6] text-white"
                  >
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                </div>
              </div>
              <!-- 空状态 -->
              <div
                v-if="filteredMaterials.length === 0"
                class="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#e5e5e5] py-12"
              >
                <svg class="mb-3 h-12 w-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="1.5"
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <p class="text-sm text-gray-600">
                  该分类下暂无素材
                </p>
              </div>
            </div>

            <!-- 项目名称输入 -->
            <div class="border-t border-[#e5e5e5] pt-6">
              <label class="mb-2 block text-sm font-medium text-[#1a1a1a]">
                项目名称 <span class="text-red-500">*</span>
              </label>
              <input
                v-model="projectName"
                type="text"
                required
                placeholder="请输入项目名称"
                class="w-full rounded-lg border border-[#e5e5e5] px-4 py-3 text-sm focus:border-[#8b5cf6] focus:outline-none focus:ring-2 focus:ring-[#8b5cf6]/20"
              />
            </div>

            <!-- 底部按钮 -->
            <div class="mt-6 flex justify-end space-x-3">
              <button
                @click="closeModal"
                class="rounded-lg border border-[#e5e5e5] bg-white px-6 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
              >
                取消
              </button>
              <button
                @click="handleSubmit"
                :disabled="selectedMaterials.length === 0 || !projectName.trim()"
                class="rounded-lg bg-[#8b5cf6] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#7c52d7] disabled:cursor-not-allowed disabled:opacity-50"
              >
                创建项目
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";

interface Category {
  id: string;
  name: string;
  icon: string;
  count: number;
}

interface Material {
  id: string;
  name: string;
  templateId: string;
  templateName: string;
  size: string;
}

interface Project {
  id: string;
  name: string;
  templateId: string;
  templateName: string;
  materialCount: number;
  duration: string;
  status: "completed" | "editing" | "draft";
  statusText: string;
  updatedAt: string;
}

// 分类数据
const categories = ref<Category[]>([
  { id: "all", name: "全部项目", icon: "M4 6h16M4 10h16M4 14h16M4 18h16", count: 0 },
  { id: "poster", name: "活动海报", icon: "M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z", count: 3 },
  { id: "social", name: "社交媒体", icon: "M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z", count: 2 },
  { id: "product", name: "产品介绍", icon: "M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z", count: 1 },
  { id: "holiday", name: "节日祝福", icon: "M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z", count: 2 },
]);

// 云素材分类（弹窗中）
const materialCategories = ref<Category[]>([
  { id: "all", name: "全部素材", icon: "M4 6h16M4 10h16M4 14h16M4 18h16", count: 0 },
  { id: "poster", name: "活动海报", icon: "M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z", count: 5 },
  { id: "social", name: "社交媒体", icon: "M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z", count: 3 },
  { id: "product", name: "产品介绍", icon: "M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z", count: 2 },
  { id: "holiday", name: "节日祝福", icon: "M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z", count: 4 },
]);

// 云素材数据
const materials = ref<Material[]>([
  { id: "1", name: "活动背景图.png", templateId: "poster", templateName: "活动海报模板", size: "2.5 MB" },
  { id: "2", name: "社交媒体封面.jpg", templateId: "social", templateName: "社交媒体封面", size: "1.2 MB" },
  { id: "3", name: "产品图标.svg", templateId: "product", templateName: "产品介绍模板", size: "156 KB" },
  { id: "4", name: "节日装饰素材.png", templateId: "holiday", templateName: "节日祝福模板", size: "3.2 MB" },
  { id: "5", name: "营销文案.txt", templateId: "poster", templateName: "活动海报模板", size: "24 KB" },
  { id: "6", name: "品牌Logo.ai", templateId: "product", templateName: "产品介绍模板", size: "4.8 MB" },
  { id: "7", name: "节日背景.png", templateId: "holiday", templateName: "节日祝福模板", size: "2.8 MB" },
  { id: "8", name: "社交媒体头图.png", templateId: "social", templateName: "社交媒体封面", size: "1.8 MB" },
  { id: "9", name: "活动主视觉.jpg", templateId: "poster", templateName: "活动海报模板", size: "4.5 MB" },
  { id: "10", name: "产品细节图.png", templateId: "product", templateName: "产品介绍模板", size: "2.1 MB" },
]);

// 视频项目数据
const projects = ref<Project[]>([
  { id: "1", name: "双11促销视频", templateId: "poster", templateName: "活动海报模板", materialCount: 5, duration: "02:15", status: "completed", statusText: "已完成", updatedAt: "2天前" },
  { id: "2", name: "新品发布视频", templateId: "product", templateName: "产品介绍模板", materialCount: 3, duration: "01:45", status: "editing", statusText: "编辑中", updatedAt: "5小时前" },
  { id: "3", name: "春节祝福视频", templateId: "holiday", templateName: "节日祝福模板", materialCount: 4, duration: "00:58", status: "completed", statusText: "已完成", updatedAt: "3天前" },
  { id: "4", name: "品牌宣传片", templateId: "product", templateName: "产品介绍模板", materialCount: 6, duration: "03:20", status: "draft", statusText: "草稿", updatedAt: "1周前" },
  { id: "5", name: "社交媒体短视频", templateId: "social", templateName: "社交媒体封面", materialCount: 2, duration: "00:30", status: "completed", statusText: "已完成", updatedAt: "2周前" },
  { id: "6", name: "年度回顾视频", templateId: "poster", templateName: "活动海报模板", materialCount: 8, duration: "05:12", status: "editing", statusText: "编辑中", updatedAt: "1天前" },
  { id: "7", name: "新年祝福视频", templateId: "holiday", templateName: "节日祝福模板", materialCount: 3, duration: "01:20", status: "completed", statusText: "已完成", updatedAt: "5天前" },
  { id: "8", name: "产品评测视频", templateId: "product", templateName: "产品介绍模板", materialCount: 4, duration: "04:05", status: "completed", statusText: "已完成", updatedAt: "1周前" },
]);

const currentCategory = ref("all");
const currentMaterialCategory = ref("all");
const showCreateModal = ref(false);
const projectName = ref("");
const selectedMaterials = ref<Material[]>([]);

// 当前分类名称
const currentCategoryName = computed(() => {
  const category = categories.value.find((c) => c.id === currentCategory.value);
  return category?.name || "全部项目";
});

// 过滤项目
const filteredProjects = computed(() => {
  if (currentCategory.value === "all") {
    return projects.value;
  }
  return projects.value.filter((p) => p.templateId === currentCategory.value);
});

// 过滤云素材
const filteredMaterials = computed(() => {
  if (currentMaterialCategory.value === "all") {
    return materials.value;
  }
  return materials.value.filter((m) => m.templateId === currentMaterialCategory.value);
});

// 检查素材是否被选中
function isMaterialSelected(id: string): boolean {
  return selectedMaterials.value.some((m) => m.id === id);
}

// 切换素材选择
function toggleMaterial(material: Material) {
  const index = selectedMaterials.value.findIndex((m) => m.id === material.id);
  if (index > -1) {
    selectedMaterials.value.splice(index, 1);
  } else {
    selectedMaterials.value.push(material);
  }
}

// 移除已选素材
function removeMaterial(index: number) {
  selectedMaterials.value.splice(index, 1);
}

// 清空选择
function clearSelection() {
  selectedMaterials.value = [];
}

// 播放项目
function playProject(project: Project) {
  alert(`播放项目：${project.name}`);
}

// 编辑项目
function editProject(project: Project) {
  alert(`编辑项目：${project.name}`);
}

// 删除项目
function deleteProject(id: string) {
  if (confirm("确定要删除这个项目吗？")) {
    projects.value = projects.value.filter((p) => p.id !== id);
    // 更新分类计数
    categories.value.forEach((cat) => {
      if (cat.id === "all") {
        cat.count = projects.value.length;
      } else {
        cat.count = projects.value.filter((p) => p.templateId === cat.id).length;
      }
    });
  }
}

// 关闭弹窗
function closeModal() {
  showCreateModal.value = false;
  projectName.value = "";
  selectedMaterials.value = [];
  currentMaterialCategory.value = "all";
}

// 提交表单
function handleSubmit() {
  if (!projectName.value.trim() || selectedMaterials.value.length === 0) return;

  // 确定项目所属模板（基于第一个选中的素材）
  const firstMaterial = selectedMaterials.value[0];
  if (!firstMaterial) return;
  const templateId = firstMaterial.templateId;
  const templateName = firstMaterial.templateName;

  // 创建新项目
  const newProject: Project = {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    name: projectName.value.trim(),
    templateId,
    templateName,
    materialCount: selectedMaterials.value.length,
    duration: "00:00",
    status: "draft",
    statusText: "草稿",
    updatedAt: "刚刚",
  };
  projects.value.unshift(newProject);

  // 更新分类计数
  categories.value.forEach((cat) => {
    if (cat.id === "all") {
      cat.count = projects.value.length;
    } else {
      cat.count = projects.value.filter((p) => p.templateId === cat.id).length;
    }
  });

  alert(`成功创建项目：${projectName.value}`);
  closeModal();
}
</script>
