<script setup lang="ts">
import { ref } from 'vue'
import { cigpassword_gpon, cigpassword_gpon_sha256 } from '../lib/cigpassword.js'

/** CIG/Nokia enable password generator. */
const props = withDefaults(
  defineProps<{
    username?: string
    /** XGS-PON variant: the username is the serial number */
    xgspon?: boolean
    passwordLen?: number
    /** Also offer the HMAC-SHA256 algorithm (Nokia XS-010X-Q 3FE49337BOCK28) */
    sha256?: boolean
  }>(),
  { username: '', xgspon: false, passwordLen: 0, sha256: false }
)

const serial = ref('')
const username = ref(props.username)
const password = ref('')
const validated = ref(false)
const algorithm = ref('md5')

function generate(event: Event) {
  validated.value = true
  if (!(event.target as HTMLFormElement).checkValidity()) return
  if (props.xgspon) {
    password.value = cigpassword_gpon(serial.value, null, props.passwordLen, true)
    username.value = serial.value
  } else if (props.sha256 && algorithm.value === 'sha256') {
    password.value = cigpassword_gpon_sha256(serial.value, props.username)
  } else {
    password.value = cigpassword_gpon(serial.value, props.username)
  }
}
</script>

<template>
  <form class="hg-form" :class="{ validated }" novalidate @submit.prevent="generate">
    <label>
      <span>GPON S/N in format GPONabc12345</span>
      <input v-model="serial" type="text" placeholder="Serial Number" required pattern="[0-9A-Za-z]{4}[0-9A-Fa-f]{8}" />
      <small class="invalid">Please provide a valid GPON S/N.</small>
    </label>
    <label v-if="sha256">
      <span>Algorithm</span>
      <select v-model="algorithm">
        <option value="md5">HMAC-MD5</option>
        <option value="sha256">HMAC-SHA256</option>
      </select>
    </label>
    <div class="actions">
      <button type="submit" class="btn btn-primary">Generate!</button>
    </div>
    <label>
      <span>Username</span>
      <input :value="username" type="text" readonly />
    </label>
    <label>
      <span>Password</span>
      <input :value="password" type="text" readonly />
    </label>
  </form>
</template>
