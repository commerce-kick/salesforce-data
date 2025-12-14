//@ts-nocheck
export function generateDataTemplate(name, options = {}) {
  const className = name.endsWith('Data') ? name : `${name}Data`;
  const { fields = [] } = options;
  
  const schemaFields = fields.length > 0 
    ? fields.map(f => `        ${f.name}: { type: '${f.type}'${f.default ? `, default: ${f.default}` : ''} }`).join(',\n')
    : `        id: { type: 'string' },
        name: { type: 'string' }`;

  return `'use strict';

var BaseData = require('../BaseData');

var ${className} = BaseData.extend({
    schema: {
${schemaFields}
    }
});

module.exports = ${className};
`;
}

export function generateEmbeddedDataTemplate(name, options = {}) {
  const className = name.endsWith('Data') ? name : `${name}Data`;
  const { fields = [] } = options;
  
  const schemaFields = fields.length > 0 
    ? fields.map(f => {
        if (f.type === 'data' || f.type === 'collection') {
          return `        ${f.name}: {\n            type: '${f.type}',\n            of: ${f.of}${f.default ? `,\n            default: ${f.default}` : ''}\n        }`;
        }
        return `        ${f.name}: { type: '${f.type}'${f.default ? `, default: ${f.default}` : ''} }`;
      }).join(',\n')
    : `        value: { type: 'string' }`;

  return `'use strict';

var BaseData = require('../BaseData');

var ${className} = BaseData.extend({
    schema: {
${schemaFields}
    }
});

module.exports = ${className};
`;
}