export default defineNuxtRouteMiddleware((to) => {
  const auth = useAuthStore()

  if (to.path.startsWith('/admin') && !auth.isAuthenticated) {
    return navigateTo('/login')
  }
})
