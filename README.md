# salesforce-data

CLI tool to generate DTO (Data Transfer Object) classes for Salesforce Commerce Cloud.

## Installation

```bash
npm install -g salesforce-data
```

Or use directly with npx:

```bash
npx salesforce-data init
```

## Quick Start

### 1. Initialize in your project

```bash
npx salesforce-data init
```

This will:
- Create `sfcc-data.config.json` configuration file
- Generate `BaseData.js` in your specified path
- Create directories for data classes and types

### 2. Create a Data class

```bash
npx salesforce-data create ProductTile
```

This will interactively guide you to:
- Choose between standard or embedded Data class
- Add fields with types
- Set default values
- Configure nested data relationships

### 3. Generate TypeScript types

```bash
npx salesforce-data generate-types
```

This auto-generates `.d.ts` files from your Data classes with proper imports for nested types.

## Commands

### `init`

Initialize salesforce-data in your project.

```bash
npx salesforce-data init
```

**Options:**
- Prompts for base path (default: `./cartridge/scripts`)
- Prompts for data path (default: `./cartridge/scripts/data`)
- Prompts for types path (default: `./types`)
- Option to auto-generate TypeScript types

### `create <name>`

Create a new Data class.

```bash
npx salesforce-data create ProductTile
npx salesforce-data create ImageData --type embedded
```

**Arguments:**
- `<name>` - Name of the Data class (automatically adds "Data" suffix if not present)

**Options:**
- `-t, --type <type>` - Type of data class: `data` or `embedded` (default: `data`)

**Interactive prompts:**
- Type of Data class (standard or embedded)
- Field name, type, and default values
- For nested data: related Data class reference

### `generate-types`

Generate TypeScript definitions from all Data classes.

```bash
npx salesforce-data generate-types
```

This scans your data directory and generates `.d.ts` files with:
- Proper TypeScript interfaces
- Imports for nested data types
- Constructor signatures

## Configuration

`sfcc-data.config.json`:

```json
{
  "basePath": "./cartridge/scripts",
  "dataPath": "./cartridge/scripts/data",
  "typesPath": "./types",
  "generateTypes": true
}
```

## Usage Example

### Create ProductTileData

```bash
npx salesforce-data create ProductTile
```

Follow the prompts:
```
? Type of Data class: Standard Data Class
? Add fields now? Yes
? Field name: id
? Field type: string
? Add default value? No
? Add another field? Yes
? Field name: productName
? Field type: string
? Add another field? Yes
? Field name: images
? Field type: data
? Related Data class: ImageGroupData
? Add default value? No
? Add another field? No
```

Generated `ProductTileData.js`:

```javascript
'use strict';

var BaseData = require('../BaseData');
var ImageGroupData = require('./ImageGroupData');

var ProductTileData = BaseData.extend({
    schema: {
        id: { type: 'string' },
        productName: { type: 'string' },
        images: {
            type: 'data',
            of: ImageGroupData
        }
    }
});

module.exports = ProductTileData;
```

### Generate TypeScript types

```bash
npx salesforce-data generate-types
```

Generated `ProductTileData.d.ts`:

```typescript
/**
 * Auto-generated TypeScript definitions
 * Generated from ProductTileData.js
 */

import type { ImageGroupDataType } from './ImageGroupData';

export interface ProductTileDataType {
    id: string;
    productName: string;
    images: ImageGroupDataType | null;
}

export interface ProductTileDataConstructor {
    from(data: any): ProductTileDataType | null;
    collect(items: any[] | any): ProductTileDataType[];
    optional(data: any): ProductTileDataType | null;
}

declare const ProductTileData: ProductTileDataConstructor;
export default ProductTileData;
```

## Features

✅ **Interactive CLI** - Guided prompts for creating Data classes
✅ **Auto-generated TypeScript** - Types generated from schemas
✅ **Nested Data Support** - Handle embedded objects and collections
✅ **SFCC Compatible** - ES5 syntax, works in Commerce Cloud
✅ **Colorful Output** - Clear, beautiful terminal output
✅ **Configurable** - Customize paths and settings

## Field Types

- `string` - String values
- `number` - Numeric values
- `boolean` - Boolean values
- `date` - Date values (converted to ISO strings)
- `array` - Generic arrays
- `object` - Generic objects
- `data` - Nested Data object (requires `of` reference)
- `collection` - Array of Data objects (requires `of` reference)

## Requirements

- Node.js >= 18.0.0

## License

MIT