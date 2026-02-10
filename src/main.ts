import { createApp } from "vue";
import { createRouter, createWebHashHistory } from "vue-router";
import App from "./App.vue";
import { checkLogin } from "./utils/cloudbase";

// 导入页面组件
import LoginPage from "./pages/LoginPage.vue";
import TemplatesPage from "./pages/TemplatesPage.vue";
import MaterialsPage from "./pages/MaterialsPage.vue";
import VideosPage from "./pages/VideosPage.vue";
import ExchangePage from "./pages/ExchangePage.vue";
import AdminLayout from "./layouts/AdminLayout.vue";

// 定义路由
const routes = [
  {
    path: "/",
    redirect: "/login",
  },
  {
    path: "/login",
    component: LoginPage,
    meta: { public: true },
  },
  {
    path: "/templates",
    component: AdminLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: "",
        name: "Templates",
        component: TemplatesPage,
      },
    ],
  },
  {
    path: "/materials",
    component: AdminLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: "",
        name: "Materials",
        component: MaterialsPage,
      },
    ],
  },
  {
    path: "/videos",
    component: AdminLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: "",
        name: "Videos",
        component: VideosPage,
      },
    ],
  },
  {
    path: "/exchange",
    component: AdminLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: "",
        name: "Exchange",
        component: ExchangePage,
      },
    ],
  },
  { path: "/:pathMatch(.*)*", redirect: "/" },
];

// 创建路由实例 - 使用hash模式避免静态托管时的刷新404问题
const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

// 路由调试
router.afterEach((to) => {
  console.log("路由跳转:", to.path, to.fullPath);
});

// 路由守卫 - 检查登录状态
router.beforeEach(async (to, _from, next) => {
  // 如果目标路由是登录页
  if (to.path === "/login") {
    // 检查是否已登录
    const isLoggedIn = await checkLogin();
    if (isLoggedIn) {
      // 已登录用户访问登录页，直接跳转到模板管理
      next("/templates");
    } else {
      // 未登录用户，放行到登录页
      next();
    }
    return;
  }

  // 对于所有其他页面（包括根路径重定向），都需要认证
  const isLoggedIn = await checkLogin();
  if (!isLoggedIn) {
    // 未登录用户，跳转到登录页
    next("/login");
    return;
  }

  // 已登录用户，放行
  next();
});

// 创建应用实例
const app = createApp(App);

// 使用路由
app.use(router);

// 挂载应用
app.mount("#app");
