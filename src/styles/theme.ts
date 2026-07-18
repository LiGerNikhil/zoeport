export const themeColors = {
  primary: "#0c831f",
  primaryDark: "#085a15",
  primaryLight: "#6dda77",
} as const

export const spacing = {
  safe: "env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)",
  safeX: "0 env(safe-area-inset-right) 0 env(safe-area-inset-left)",
  safeY: "env(safe-area-inset-top) 0 env(safe-area-inset-bottom) 0",
} as const
