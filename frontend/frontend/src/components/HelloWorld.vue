<script setup lang="ts">
import { onMounted, ref } from 'vue';
import axios from 'axios';
defineProps<{
  msg: string
}>()
let test_msg = ref('????????????')
async function fetchMsg() {
  console.log('fetch...')
  try {
        const response = await axios.get('http://localhost:8000/');
        test_msg.value= response.data.message;
      } catch (error) {
        console.error(error);
        test_msg.value = 'Failed to fetch data';
      }
}
</script>

<template>
  <div class="greetings">
    <h1 class="green">{{ msg }}</h1>
    <button @click="fetchMsg">fetch msg</button>
    <h1>{{ test_msg }}</h1>
    <h3>
      You’ve successfully created a project with
      <a href="https://vite.dev/" target="_blank" rel="noopener">Vite</a> +
      <a href="https://vuejs.org/" target="_blank" rel="noopener">Vue 3</a>. What's next?
    </h3>
  </div>
</template>

<style scoped>
h1 {
  font-weight: 500;
  font-size: 2.6rem;
  position: relative;
  top: -10px;
}

h3 {
  font-size: 1.2rem;
}

.greetings h1,
.greetings h3 {
  text-align: center;
}

@media (min-width: 1024px) {
  .greetings h1,
  .greetings h3 {
    text-align: left;
  }
}
</style>
