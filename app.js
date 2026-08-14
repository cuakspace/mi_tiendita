const path = require('node:path');
const express = require('express'); 
const {create} = require('express-handlebars');
const fileUpload = require ('express-fileupload');
const {routes} = require ('./src/routes');
require('./src/config/cloudinary');
const app = express();
const PORT = process.env.PORT || 3000;

const hbs = create({
    helpers: {
        formatCurrency: function (value) {
            const formatter = new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD'
            });

            return formatter.format(value)
        }
    }
})

app.engine('handlebars', hbs.engine);
app.set('view engine', 'handlebars');
app.set('views', './views');

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(fileUpload({ useTempFiles: true, tempFileDir: path.join(__dirname, 'tmp/') }));
app.use(routes);

app.use((error, req, res, next) => {
  console.error('Error global de la aplicación:', error);
  res.status(error.status || 500).json({
    ok: false,
    message: error.message || 'Ocurrió un error interno en el servidor.'
  });
});

const startServer = () => {
  try {
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('No se pudo iniciar el servidor:', error);
    process.exit(1);
  } finally {
    console.log('Verificación de inicio del servidor completada.');
  }
};

startServer();