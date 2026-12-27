/** TanStack Query `refetchInterval`: ruxsat xatosidan (4xx) keyin so‘rov takrorlanmaydi. */
export const pollEvery = (ms) => (query) => {
  const status = query.state.error?.status
  return status >= 400 && status < 500 ? false : ms
}
