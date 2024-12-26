import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useUserStore = defineStore('user',()=>{
    //判断用户是否登录
    const isLoggedIn =  ref(localStorage.getItem('isLoggedIn') === 'true');
    const router = useRouter()
    const route = useRoute()
    //登录后重导向路径
    const redirectPath = ref(route.path)
    function login(){
        localStorage.setItem('isLoggedIn', 'true');
        isLoggedIn.value = true
        router.push({path:redirectPath.value})
    }            
    function logout(){
        localStorage.removeItem('isLoggedIn');
        isLoggedIn.value = false
        router.push('/login')
    }   
    return {isLoggedIn,redirectPath,login,logout}
})
 