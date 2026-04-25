import { jsxRenderer } from 'hono/jsx-renderer'

export const renderer = jsxRenderer(({ children }) => {
  return (
    <html>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Ethiopic:wght@100..900&display=swap" rel="stylesheet">
        <link href="/static/style.css" rel="stylesheet" />
        <link rel="apple-touch-icon" href="/static/apple-touch-icon.png">
        <link rel="icon" type="image/x-icon" href="/static/favicon.ico">
        <link rel="manifest" href="/static/manifest.json">
      </head>
      <body>{children}</body>
    </html>
  )
})
