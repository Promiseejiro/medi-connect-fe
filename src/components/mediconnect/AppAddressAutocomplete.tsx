"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, MapPin } from "lucide-react";

export interface AddressData {
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  latitude?: number;
  longitude?: number;
  osmId?: string | number;
}

interface PhotonFeature {
  type: "Feature";
  properties: {
    osm_type?: string;
    osm_id?: number;
    name?: string;
    street?: string;
    housenumber?: string;
    postcode?: string;
    city?: string;
    district?: string;
    state?: string;
    country?: string;
    countrycode?: string;
    locality?: string;
    county?: string;
  };
  geometry?: {
    type: "Point";
    coordinates: [number, number];
  };
}

interface PhotonResponse {
  type: "FeatureCollection";
  features: PhotonFeature[];
}

interface AppAddressAutocompleteProps {
  name?: string;
  label?: string;
  placeholder?: string;
  value?: string;
  error?: string;
  touched?: boolean;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  onChange?: (value: string) => void;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  onAddressSelect?: (address: AddressData) => void;
}

const PHOTON_API_URL = "https://photon.komoot.io/api/";

export default function AppAddressAutocomplete({
  name = "address",
  label = "Address",
  placeholder = "Start typing your address",
  value = "",
  error,
  touched,
  required = false,
  disabled = false,
  className = "",
  onChange,
  onBlur,
  onAddressSelect,
}: AppAddressAutocompleteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<PhotonFeature[]>([]);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const getSuggestionLabel = (feature: PhotonFeature) => {
    const { name, street, housenumber, city, district, state, country } =
      feature.properties;

    const parts: string[] = [];

    if (housenumber && street) {
      parts.push(`${housenumber} ${street}`);
    } else if (street) {
      parts.push(street);
    } else if (name) {
      parts.push(name);
    }

    if (city) {
      parts.push(city);
    } else if (district) {
      parts.push(district);
    }

    if (state) {
      parts.push(state);
    }

    if (country) {
      parts.push(country);
    }

    return parts.join(", ");
  };

  const searchAddress = useCallback(async (query: string) => {
    if (query.trim().length < 3) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    abortControllerRef.current?.abort();

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      setIsLoading(true);
 
      const params = new URLSearchParams({
        q: query,
        limit: "6",
        lang: "en",
      });

      const response = await fetch(`${PHOTON_API_URL}?${params.toString()}`, {
        signal: controller.signal,
        headers: {
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to search address");
      }

      const data: PhotonResponse = await response.json();

      setSuggestions(data.features || []);
      setIsOpen(true);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      console.error("Address search error:", error);

      setSuggestions([]);
      setIsOpen(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (!value || value.trim().length < 3) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    debounceRef.current = setTimeout(() => {
      searchAddress(value);
    }, 400);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [value, searchAddress]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSelect = (feature: PhotonFeature) => {
    const properties = feature.properties;
    const coordinates = feature.geometry?.coordinates;

    const address = getSuggestionLabel(feature);

    const addressData: AddressData = {
      address,
      city:
        properties.city ||
        properties.locality ||
        properties.district ||
        properties.county ||
        "",
      state: properties.state || "",
      postalCode: properties.postcode || "",
      country: properties.country || "",
      latitude: coordinates?.[1],
      longitude: coordinates?.[0],
      osmId: properties.osm_id,
    };

    onChange?.(address);
    onAddressSelect?.(addressData);

    setSuggestions([]);
    setIsOpen(false);

    inputRef.current?.blur();
  };

  const hasError = Boolean(error && touched);

  return (
    <div ref={containerRef} className="flex w-full flex-col">
      {label && (
        <label
          htmlFor={name}
          className="mb-2 block text-[11px] font-semibold text-[#33443c]"
        >
          {label}

          {required && <span className="ml-1 text-red-500">*</span>}
        </label>
      )}

      <div className="relative w-full">
        <div className={`relative w-full transition ${className}`}>
          <MapPin
            size={16}
            className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-[#9aa49e]"
          />

          <input
            ref={inputRef}
            id={name}
            name={name}
            type="text"
            value={value}
            onChange={(event) => {
              onChange?.(event.target.value);
            }}
            onFocus={() => {
              if (suggestions.length > 0) {
                setIsOpen(true);
              }
            }}
            onBlur={onBlur}
            placeholder={placeholder}
            disabled={disabled}
            autoComplete="off"
            className={`h-12 w-full rounded-xl border bg-[#fafbf8] pl-11 pr-10 text-[12px] text-[#293c34] outline-none transition placeholder:text-[#9aa49e] focus:ring-2 ${
              hasError
                ? "border-red-500 focus:border-red-500 focus:ring-red-500/10"
                : "border-[#dfe6da] focus:border-[#4e8848] focus:ring-[#4e8848]/10"
            } disabled:cursor-not-allowed disabled:opacity-60`}
          />

          {isLoading && (
            <Loader2
              size={16}
              className="absolute right-4 top-1/2 -translate-y-1/2 animate-spin text-[#9aa49e]"
            />
          )}
        </div>

        {isOpen && (
          <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-72 overflow-y-auto rounded-xl border border-[#dfe6da] bg-white shadow-lg">
            {isLoading ? (
              <div className="flex items-center gap-2 px-4 py-4 text-[11px] text-[#68746f]">
                <Loader2 size={15} className="animate-spin" />
                Searching addresses...
              </div>
            ) : suggestions.length > 0 ? (
              <>
                {suggestions.map((feature, index) => {
                  const properties = feature.properties;

                  const address = getSuggestionLabel(feature);

                  return (
                    <button
                      key={`${properties.osm_id ?? "address"}-${index}`}
                      type="button"
                      onMouseDown={(event) => {
                        event.preventDefault();
                      }}
                      onClick={() => handleSelect(feature)}
                      className="flex w-full items-start gap-3 border-b border-[#edf1eb] px-4 py-3 text-left transition hover:bg-[#f5f8f2]"
                    >
                      <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#eaf2e4] text-[#4e8848]">
                        <MapPin size={14} />
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[11px] font-semibold text-[#293c34]">
                          {properties.name ||
                            (properties.housenumber && properties.street
                              ? `${properties.housenumber} ${properties.street}`
                              : properties.street) ||
                            "Address"}
                        </span>

                        <span className="mt-0.5 block line-clamp-2 text-[10px] leading-4 text-[#7d8982]">
                          {address}
                        </span>
                      </span>
                    </button>
                  );
                })}

                <div className="px-4 py-2 text-[9px] text-[#9aa49e]">
                  Address data © OpenStreetMap contributors
                </div>
              </>
            ) : value.trim().length >= 3 ? (
              <div className="px-4 py-4 text-center text-[11px] text-[#68746f]">
                No addresses found.
              </div>
            ) : null}
          </div>
        )}
      </div>

      {hasError && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
