<script setup lang="ts">
</script>

<template>
	<q-layout view="hHh lpR fFf">
		<q-header elevated>
			<q-toolbar>
				<q-toolbar-title>Rate My Poutine</q-toolbar-title>
				<q-space />
				<q-btn flat dense icon="home" to="/" />
				<q-btn flat dense icon="add" to="/submit" />
			</q-toolbar>
		</q-header>

		<q-page-container>
			<router-view />
		</q-page-container>
	</q-layout>
</template>

<style scoped>
</style>
