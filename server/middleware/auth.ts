export default defineEventHandler(async (event) => {
  event.context.user = await getUserFromCookie(event)
})