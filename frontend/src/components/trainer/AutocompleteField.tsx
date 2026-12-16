import { KeyboardEvent, useEffect, useState } from 'react';

const MAX_SEARCH_RESULTS = 10;

export interface AutocompleteOption {
  id: number;
  label: string;
  detail?: string;
  searchText?: string;
}

interface AutocompleteFieldProps {
  id: string;
  label: string;
  placeholder: string;
  options: AutocompleteOption[];
  selectedId: number;
  onSelect: (id: number) => void;
}

export function AutocompleteField({
  id,
  label,
  placeholder,
  options,
  selectedId,
  onSelect,
}: AutocompleteFieldProps) {
  const selectedOption = options.find((option) => option.id === selectedId);
  const [query, setQuery] = useState(selectedOption?.label ?? '');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const normalizedQuery = query.trim().toLowerCase();
  const matchingOptions = normalizedQuery
    ? options.filter((option) =>
        (option.searchText ?? `${option.label} ${option.detail ?? ''}`)
          .toLowerCase()
          .includes(normalizedQuery),
      )
    : [];
  const suggestions = matchingOptions.slice(0, MAX_SEARCH_RESULTS);

  useEffect(() => {
    setQuery(selectedOption?.label ?? '');
  }, [selectedOption?.id, selectedOption?.label]);

  function selectOption(option: AutocompleteOption) {
    onSelect(option.id);
    setQuery(option.label);
    setIsOpen(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' && suggestions.length > 0) {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((index) => (isOpen ? (index + 1) % suggestions.length : 0));
    } else if (event.key === 'ArrowUp' && suggestions.length > 0) {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((index) =>
        isOpen ? (index - 1 + suggestions.length) % suggestions.length : 0,
      );
    } else if (event.key === 'Enter' && isOpen && suggestions[activeIndex]) {
      event.preventDefault();
      selectOption(suggestions[activeIndex]);
    } else if (event.key === 'Escape') {
      setIsOpen(false);
    }
  }

  return (
    <div className="autocomplete-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="search"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={isOpen && normalizedQuery.length > 0}
        aria-controls={`${id}-suggestions`}
        aria-activedescendant={
          isOpen && suggestions[activeIndex] ? `${id}-option-${activeIndex}` : undefined
        }
        autoComplete="off"
        placeholder={placeholder}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActiveIndex(0);
          setIsOpen(true);
        }}
        onFocus={(event) => {
          event.currentTarget.select();
          if (normalizedQuery) setIsOpen(true);
        }}
        onBlur={() => setIsOpen(false)}
        onKeyDown={handleKeyDown}
      />
      <small className="autocomplete-hint">
        {options.length === 0 ? 'No hay opciones disponibles.' : 'Escribí para buscar.'}
      </small>
      {selectedOption && normalizedQuery !== selectedOption.label.toLowerCase() && (
        <small className="autocomplete-selected">Seleccionado: {selectedOption.label}</small>
      )}
      {isOpen && normalizedQuery && (
        <div id={`${id}-suggestions`} className="autocomplete-suggestions" role="listbox">
          {suggestions.length > 0 ? (
            <>
              {suggestions.map((option, index) => (
                <button
                  id={`${id}-option-${index}`}
                  key={option.id}
                  type="button"
                  role="option"
                  aria-selected={index === activeIndex}
                  className={index === activeIndex ? 'active' : ''}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => selectOption(option)}
                >
                  <span>{option.label}</span>
                  {option.detail && <small>{option.detail}</small>}
                </button>
              ))}
              {matchingOptions.length > MAX_SEARCH_RESULTS && (
                <small className="autocomplete-more">
                  Mostrando {MAX_SEARCH_RESULTS}; refiná la búsqueda para ver más opciones.
                </small>
              )}
            </>
          ) : (
            <div className="autocomplete-empty">No se encontraron coincidencias.</div>
          )}
        </div>
      )}
    </div>
  );
}
