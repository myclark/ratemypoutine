<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { api } from '../api'

type Rating = { id: number; poutineId: number; stars: number; comment: string | null; createdAt: string }

type Poutine = {
	id: number
	title: string
	description: string | null
	restaurant: string | null
	imagePath: string | null
	createdAt: string
	ratings: Rating[]
}

const route = useRoute()
const id = Number(route.params.id)

const poutine = ref<Poutine | null>(null)
const loading = ref(true)

const newStars = ref(0)
const newComment = ref('')
const submitting = ref(false)

const avgStars = computed(() => {
	if (!poutine.value?.ratings?.length) return 0
	const sum = poutine.value.ratings.reduce((a, r) => a + r.stars, 0)
	return sum / poutine.value.ratings.length
})

async function load() {
	loading.value = true
	try {
		const { data } = await api.get<Poutine>(`/poutines/${id}`)
		poutine.value = data
	} finally {
		loading.value = false
	}
}

async function submitRating() {
	if (!newStars.value) return
	submitting.value = true
	try {
		await api.post(`/poutines/${id}/ratings`, { stars: newStars.value, comment: newComment.value || undefined })
		newStars.value = 0
		newComment.value = ''
		await load()
	} finally {
		submitting.value = false
	}
}

onMounted(load)
</script>

<template>
	<q-page class="q-pa-md">
		<q-linear-progress v-if="loading" indeterminate color="primary" />
		<div v-else-if="poutine" class="q-gutter-md">
			<q-card>
				<q-img v-if="poutine.imagePath" :src="poutine.imagePath" ratio="16/9" />
				<q-card-section>
					<div class="text-h5">{{ poutine.title }}</div>
					<div class="text-subtitle2">{{ poutine.restaurant || 'Unknown' }}</div>
					<div class="q-mt-sm">{{ poutine.description }}</div>
				</q-card-section>
				<q-separator />
				<q-card-section>
					<div class="row items-center">
						<q-rating :model-value="avgStars" max="5" color="amber" size="24px" readonly />
						<div class="q-ml-sm">Average of {{ poutine.ratings.length }} ratings</div>
					</div>
				</q-card-section>
			</q-card>

			<q-card>
				<q-card-section>
					<div class="text-subtitle1">Add your rating</div>
				</q-card-section>
				<q-card-section>
					<q-rating v-model="newStars" max="5" color="amber" size="24px" />
					<q-input v-model="newComment" label="Comment (optional)" type="textarea" outlined class="q-mt-md" />
				</q-card-section>
				<q-card-actions align="right">
					<q-btn :loading="submitting" color="primary" label="Submit" @click="submitRating" />
				</q-card-actions>
			</q-card>

			<q-card>
				<q-card-section>
					<div class="text-subtitle1">Ratings</div>
				</q-card-section>
				<q-separator />
				<q-list separator>
					<q-item v-for="r in poutine.ratings" :key="r.id">
						<q-item-section>
							<q-rating :model-value="r.stars" max="5" color="amber" size="18px" readonly />
							<div class="text-caption q-mt-xs">{{ r.comment }}</div>
						</q-item-section>
						<q-item-section side>{{ new Date(r.createdAt).toLocaleString() }}</q-item-section>
					</q-item>
				</q-list>
			</q-card>
		</div>
	</q-page>
</template>

<style scoped>
</style>