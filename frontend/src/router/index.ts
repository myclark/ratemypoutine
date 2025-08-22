import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'

const HomeFeed = () => import('../pages/HomeFeed.vue')
const SubmitPoutine = () => import('../pages/SubmitPoutine.vue')
const PoutineDetail = () => import('../pages/PoutineDetail.vue')

const routes: RouteRecordRaw[] = [
	{ path: '/', name: 'home', component: HomeFeed },
	{ path: '/submit', name: 'submit', component: SubmitPoutine },
	{ path: '/poutines/:id', name: 'poutine-detail', component: PoutineDetail, props: true }
]

export const router = createRouter({
	history: createWebHistory(),
	routes
})