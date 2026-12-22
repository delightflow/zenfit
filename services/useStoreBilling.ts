// 웹 결제 화면에서는 네이티브 스토어 모듈을 불러오지 않는다.
export function useStoreBilling(): ReturnType<typeof import('./useStoreBilling.native').useStoreBilling> | null {
  return null;
}
