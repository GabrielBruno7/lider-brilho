import React from 'react';

/**
 * Formata um valor numérico para o formato de moeda brasileira
 */
export function formatCurrency(value: number): string {
  return value.toLocaleString('pt-BR', { 
    style: 'currency', 
    currency: 'BRL' 
  });
}

/**
 * Remove a formatação de moeda e retorna o valor numérico
 */
export function parseCurrency(value: string): number {
  const numericValue = parseFloat(value.replace(/\D/g, '')) / 100;
  return isNaN(numericValue) ? 0 : numericValue;
}

/**
 * Hook para manipular input de moeda com máscara
 */
export function useCurrencyInput(initialValue: number = 0) {
  const [formattedValue, setFormattedValue] = React.useState(
    initialValue > 0 ? formatCurrency(initialValue) : ''
  );
  const [numericValue, setNumericValue] = React.useState(initialValue);

  const handleChange = (value: string) => {
    const numeric = parseCurrency(value);
    setNumericValue(numeric);
    setFormattedValue(numeric > 0 ? formatCurrency(numeric) : '');
  };

  return {
    formattedValue,
    numericValue,
    handleChange,
    setFormattedValue,
    setNumericValue
  };
}
