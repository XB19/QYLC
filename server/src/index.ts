import 'dotenv/config'
import { app } from './app'
import { PORT } from './config'

app.listen(PORT, () => {
  console.log(`Serveur API à l'écoute sur http://127.0.0.1:${PORT}`)
})
