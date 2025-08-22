<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../api'

const router = useRouter()

const title = ref('')
const restaurant = ref('')
const description = ref('')
const image = ref<File | null>(null)
const submitting = ref(false)

async function submitForm() {
	if (!title.value) return
	submitting.value = true
	try {
		const form = new FormData()
		form.append('title', title.value)
		form.append('restaurant', restaurant.value)
		description.value && form.append('description', description.value)
		if (image.value) form.append('image', image.value)
		const { data } = await api.post('/poutines', form, { headers: { 'Content-Type': 'multipart/form-data' } })
		router.push(`/poutines/${data.id}`)
	} finally {
		submitting.value = false
	}
}
</script>

<template>
	<q-page class="q-pa-md">
		<div class="row justify-center">
			<div class="col-12 col-md-8 col-lg-6">
				<q-card>
					<q-card-section>
						<div class="text-h6">Submit a Poutine</div>
					</q-card-section>
					<q-separator />
					<q-card-section>
						<q-input v-model="title" label="Title" dense outlined class="q-mb-md" />
						<q-input v-model="restaurant" label="Restaurant" dense outlined class="q-mb-md" />
						<q-input v-model="description" label="Description" type="textarea" outlined class="q-mb-md" />
						<q-file v-model="image" label="Image" accept="image/*" use-chips outlined />
					</q-card-section>
					<q-card-actions align="right">
						<q-btn :loading="submitting" color="primary" label="Submit" @click="submitForm" />
					</q-card-actions>
				</q-card>
			</div>
		</div>
	</q-page>
</template>

<style scoped>
</style>