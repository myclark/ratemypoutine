<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '../api'

type Poutine = {
	id: number
	title: string
	description: string | null
	restaurant: string | null
	imagePath: string | null
	createdAt: string
	avgStars?: number
	ratingCount?: number
}

const poutines = ref<Poutine[]>([])
const loading = ref(true)

onMounted(async () => {
	try {
		const { data } = await api.get<Poutine[]>('/poutines')
		poutines.value = data
	} finally {
		loading.value = false
	}
})
</script>

<template>
	<q-page class="q-pa-md">
		<div class="row items-center q-mb-md">
			<div class="col">
				<h4 class="q-my-none">Latest Poutines</h4>
			</div>
			<div class="col-auto">
				<q-btn color="primary" icon="add" label="Submit" to="/submit" />
			</div>
		</div>
		<q-linear-progress v-if="loading" indeterminate color="primary" />
		<div class="row q-col-gutter-md q-mt-md">
			<div v-for="p in poutines" :key="p.id" class="col-12 col-sm-6 col-md-4">
				<q-card clickable :to="`/poutines/${p.id}`">
					<q-img v-if="p.imagePath" :src="p.imagePath" ratio="16/9" />
					<q-card-section>
						<div class="text-h6">{{ p.title }}</div>
						<div class="text-subtitle2">{{ p.restaurant || 'Unknown' }}</div>
					</q-card-section>
					<q-card-section class="q-pt-none">
						<div class="row items-center">
							<q-rating v-model="(p.avgStars as number)" max="5" color="amber" size="18px" readonly />
							<div class="q-ml-sm">({{ p.ratingCount || 0 }})</div>
						</div>
					</q-card-section>
				</q-card>
			</div>
		</div>
	</q-page>
</template>

<style scoped>
</style>