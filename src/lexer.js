// src/lexer.js

const reservedWords = new Set([
  'let', 'var', 'if', 'else', 'for', 'while', 'func', 'return',
  'class', 'struct', 'enum', 'protocol', 'extension', 'import',
  'in', 'do', 'catch', 'try', 'throw', 'guard', 'defer', 'switch',
  'case', 'default', 'break', 'continue', 'true', 'false', 'nil'
]);

const arithmeticOperators = ['+', '-', '*', '/', '%'];
const comparisonOperators = ['==', '!=', '<', '<=', '>', '>='];
const logicalOperators = ['&&', '||', '!'];
const assignmentOperators = ['=', '+=', '-=', '*=', '/=', '%='];
const incrementOperators = ['++', '--'];
const parentheses = ['(', ')'];
const braces = ['{', '}'];
const brackets = ['[', ']'];
const terminal = ';';
const separator = ',';

function isWhitespace(c) {
  return c === ' ' || c === '\n' || c === '\t' || c === '\r';
}

function isLetter(c) {
  return (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || c === '_';
}

function isDigit(c) {
  return c >= '0' && c <= '9';
}

function analyzeCode(code) {
  const tokens = [];
  const errores = [];
  let i = 0;
  let position = 0;

  while (i < code.length) {
    if (isWhitespace(code[i])) {
      i++;
      continue;
    }

    // Comentarios de línea
    if (code[i] === '/' && code[i + 1] === '/') {
      let value = '//'; i += 2;
      while (i < code.length && code[i] !== '\n') {
        value += code[i++];
      }
      tokens.push({ lexema: value, categoria: 'Comentario de línea', posicion: position++ });
      continue;
    }

    // Comentarios de bloque
    if (code[i] === '/' && code[i + 1] === '*') {
      let value = '/*'; i += 2;
      let cerrado = false;
      while (i < code.length - 1) {
        if (code[i] === '*' && code[i + 1] === '/') {
          value += '*/';
          i += 2;
          cerrado = true;
          break;
        }
        value += code[i++];
      }
      if (!cerrado) {
        errores.push({ lexema: value, categoria: 'Error: comentario sin cerrar', posicion: position++ });
      } else {
        tokens.push({ lexema: value, categoria: 'Comentario de bloque', posicion: position++ });
      }
      continue;
    }

    // Cadenas de caracteres
    if (code[i] === '"') {
      let value = '"'; i++;
      let cerrado = false;
      while (i < code.length) {
        if (code[i] === '\\') {
          value += code[i++];
          if (i < code.length) value += code[i++];
        } else if (code[i] === '"') {
          value += '"';
          i++;
          cerrado = true;
          break;
        } else {
          value += code[i++];
        }
      }
      if (!cerrado) {
        errores.push({ lexema: value, categoria: 'Error: cadena sin cerrar', posicion: position++ });
      } else {
        tokens.push({ lexema: value, categoria: 'Cadena de caracteres', posicion: position++ });
      }
      continue;
    }

    // Números naturales o reales
    if (isDigit(code[i])) {
      let value = '';
      let hasDot = false;
      while (i < code.length && (isDigit(code[i]) || (!hasDot && code[i] === '.'))) {
        if (code[i] === '.') hasDot = true;
        value += code[i++];
      }
      tokens.push({
        lexema: value,
        categoria: hasDot ? 'Número Decimal (Double)' : 'Número Entero (Int)',
        posicion: position++
      });
      continue;
    }

    // Identificadores y palabras reservadas
    if (isLetter(code[i])) {
      let value = '';
      while (i < code.length && (isLetter(code[i]) || isDigit(code[i]) || code[i] === '_')) {
        value += code[i++];
      }
      if (value.length > 15) {
        errores.push({ lexema: value, categoria: 'Error: identificador demasiado largo', posicion: position++ });
        continue;
      }
      if (reservedWords.has(value)) {
        tokens.push({ lexema: value, categoria: 'Palabra reservada', posicion: position++ });
      } else {
        tokens.push({ lexema: value, categoria: 'Identificador', posicion: position++ });
      }
      continue;
    }

    // Operadores dobles
    const twoChar = code[i] + (code[i + 1] || '');
    if (
      comparisonOperators.includes(twoChar) ||
      logicalOperators.includes(twoChar) ||
      incrementOperators.includes(twoChar) ||
      assignmentOperators.includes(twoChar)
    ) {
      tokens.push({ lexema: twoChar, categoria: 'Operador', posicion: position++ });
      i += 2;
      continue;
    }

    // Operadores simples
    if (arithmeticOperators.includes(code[i])) {
      tokens.push({ lexema: code[i], categoria: 'Operador aritmético', posicion: position++ });
      i++;
      continue;
    }
    if (comparisonOperators.includes(code[i])) {
      tokens.push({ lexema: code[i], categoria: 'Operador de comparación', posicion: position++ });
      i++;
      continue;
    }
    if (logicalOperators.includes(code[i])) {
      tokens.push({ lexema: code[i], categoria: 'Operador lógico', posicion: position++ });
      i++;
      continue;
    }
    if (assignmentOperators.includes(code[i])) {
      tokens.push({ lexema: code[i], categoria: 'Operador de asignación', posicion: position++ });
      i++;
      continue;
    }

    // Paréntesis, llaves, terminal, separador
    if (parentheses.includes(code[i])) {
      tokens.push({ lexema: code[i], categoria: 'Paréntesis', posicion: position++ });
      i++;
      continue;
    }
    if (braces.includes(code[i])) {
      tokens.push({ lexema: code[i], categoria: 'Llave', posicion: position++ });
      i++;
      continue;
    }
    if (brackets.includes(code[i])) {
      tokens.push({ lexema: code[i], categoria: 'Corchete', posicion: position++ });
      i++;
      continue;
    }
    if (code[i] === terminal) {
      tokens.push({ lexema: code[i], categoria: 'Terminal (fin de sentencia)', posicion: position++ });
      i++;
      continue;
    }
    if (code[i] === separator) {
      tokens.push({ lexema: code[i], categoria: 'Separador', posicion: position++ });
      i++;
      continue;
    }

    // Token no reconocido
    errores.push({ lexema: code[i], categoria: 'Token no reconocido', posicion: position++ });
    i++;
  }

  return { tokens, errores };
}

module.exports = { analyzeCode: analyzeCode };


