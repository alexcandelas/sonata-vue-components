# Sonata Vue Components

Vue UI components styled with [Sonata CSS](https://github.com/alexcandelas/sonata).

> ⚠️ Currently in early beta. Not intended for production use.

## Getting started

1. Installation:
```bash
npm install sonata-vue-components
# or
pnpm add sonata-vue-components
```

2. Register the package as a plugin in your Vue application:

```js
import SonataVueComponents from "sonata-vue-components";

app.use(SonataVueComponents)
```

3. Tell Sonata to generate the classes from this package by adding the content path in `sonata.config.js`:
```js
export default {
    content: [
        // Your project files...
        'node_modules/sonata-vue-components/dist/*.js',
    ]
}
```

## License

Released under the [MIT License](https://github.com/alexcandelas/sonata-vue-components/blob/master/LICENSE).
