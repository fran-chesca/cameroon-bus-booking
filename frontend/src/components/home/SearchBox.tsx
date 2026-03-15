// components/home/SearchBox.tsx

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/components/ui/command';
import { format } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import { MapPin, Calendar as CalendarIcon, Users, Search, ArrowRightLeft } from 'lucide-react';
import { citiesApi } from '@/lib/api';
import { City } from '@/types';
import { cn } from '@/lib/utils';

export function SearchBox() {
    const router = useRouter();
    const { language, t } = useLanguage();
    const [cities, setCities] = useState<City[]>([]);
    const [loading, setLoading] = useState(true);

    const [originCity, setOriginCity] = useState<City | null>(null);
    const [destinationCity, setDestinationCity] = useState<City | null>(null);
    const [date, setDate] = useState<Date | undefined>(undefined);
    const [passengers, setPassengers] = useState(1);

    const [originOpen, setOriginOpen] = useState(false);
    const [destOpen, setDestOpen] = useState(false);
    const [dateOpen, setDateOpen] = useState(false);
    const [passengersOpen, setPassengersOpen] = useState(false);

    useEffect(() => {
        const fetchCities = async () => {
            try {
                const response = await citiesApi.getAll({ active: true });
                setCities(response.data.data);
            } catch (error) {
                console.error('Failed to fetch cities:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchCities();
    }, []);

    const swapCities = () => {
        const temp = originCity;
        setOriginCity(destinationCity);
        setDestinationCity(temp);
    };

    const handleSearch = () => {
        if (!originCity || !destinationCity || !date) {
            return;
        }

        const params = new URLSearchParams({
            origin: originCity.id.toString(),
            destination: destinationCity.id.toString(),
            date: format(date, 'yyyy-MM-dd'),
            passengers: passengers.toString(),
        });

        router.push(`/search?${params.toString()}`);
    };

    const dateLocale = language === 'fr' ? fr : enUS;

    return (
        <div className="bg-white rounded-xl shadow-xl p-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                {/* Origin City */}
                <div className="md:col-span-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        {t('home.search.from')}
                    </label>
                    <Popover open={originOpen} onOpenChange={setOriginOpen}>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                role="combobox"
                                aria-expanded={originOpen}
                                className="w-full justify-start text-left font-normal h-12"
                            >
                                <MapPin className="mr-2 h-4 w-4 text-gray-400" />
                                {originCity ? (
                                    <span>{language === 'fr' ? originCity.name_fr : originCity.name_en}</span>
                                ) : (
                                    <span className="text-gray-400">
                    {language === 'fr' ? 'Ville de départ' : 'Departure city'}
                  </span>
                                )}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[300px] p-0" align="start">
                            <Command>
                                <CommandInput placeholder={language === 'fr' ? 'Rechercher une ville...' : 'Search city...'} />
                                <CommandList>
                                    <CommandEmpty>
                                        {language === 'fr' ? 'Aucune ville trouvée.' : 'No city found.'}
                                    </CommandEmpty>
                                    <CommandGroup>
                                        {cities.map((city) => (
                                            <CommandItem
                                                key={city.id}
                                                value={city.name_en}
                                                onSelect={() => {
                                                    setOriginCity(city);
                                                    setOriginOpen(false);
                                                }}
                                            >
                                                <MapPin className="mr-2 h-4 w-4" />
                                                {language === 'fr' ? city.name_fr : city.name_en}
                                                <span className="ml-2 text-xs text-gray-400">{city.region}</span>
                                            </CommandItem>
                                        ))}
                                    </CommandGroup>
                                </CommandList>
                            </Command>
                        </PopoverContent>
                    </Popover>
                </div>

                {/* Swap Button */}
                <div className="hidden md:flex md:col-span-1 items-end justify-center pb-1">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={swapCities}
                        className="rounded-full"
                    >
                        <ArrowRightLeft className="h-4 w-4" />
                    </Button>
                </div>

                {/* Destination City */}
                <div className="md:col-span-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        {t('home.search.to')}
                    </label>
                    <Popover open={destOpen} onOpenChange={setDestOpen}>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                role="combobox"
                                aria-expanded={destOpen}
                                className="w-full justify-start text-left font-normal h-12"
                            >
                                <MapPin className="mr-2 h-4 w-4 text-gray-400" />
                                {destinationCity ? (
                                    <span>{language === 'fr' ? destinationCity.name_fr : destinationCity.name_en}</span>
                                ) : (
                                    <span className="text-gray-400">
                    {language === 'fr' ? 'Ville d\'arrivée' : 'Arrival city'}
                  </span>
                                )}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[300px] p-0" align="start">
                            <Command>
                                <CommandInput placeholder={language === 'fr' ? 'Rechercher une ville...' : 'Search city...'} />
                                <CommandList>
                                    <CommandEmpty>
                                        {language === 'fr' ? 'Aucune ville trouvée.' : 'No city found.'}
                                    </CommandEmpty>
                                    <CommandGroup>
                                        {cities.filter(c => c.id !== originCity?.id).map((city) => (
                                            <CommandItem
                                                key={city.id}
                                                value={city.name_en}
                                                onSelect={() => {
                                                    setDestinationCity(city);
                                                    setDestOpen(false);
                                                }}
                                            >
                                                <MapPin className="mr-2 h-4 w-4" />
                                                {language === 'fr' ? city.name_fr : city.name_en}
                                                <span className="ml-2 text-xs text-gray-400">{city.region}</span>
                                            </CommandItem>
                                        ))}
                                    </CommandGroup>
                                </CommandList>
                            </Command>
                        </PopoverContent>
                    </Popover>
                </div>

                {/* Date */}
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        {t('home.search.date')}
                    </label>
                    <Popover open={dateOpen} onOpenChange={setDateOpen}>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                className={cn(
                                    'w-full justify-start text-left font-normal h-12',
                                    !date && 'text-gray-400'
                                )}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {date ? (
                                    format(date, 'PPP', { locale: dateLocale })
                                ) : (
                                    <span>{language === 'fr' ? 'Sélectionner' : 'Pick a date'}</span>
                                )}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                mode="single"
                                selected={date}
                                onSelect={(date) => {
                                    setDate(date);
                                    setDateOpen(false);
                                }}
                                disabled={(date) => date < new Date()}
                                initialFocus
                                locale={dateLocale}
                            />
                        </PopoverContent>
                    </Popover>
                </div>

                {/* Passengers */}
                <div className="md:col-span-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        {t('home.search.passengers')}
                    </label>
                    <Popover open={passengersOpen} onOpenChange={setPassengersOpen}>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                className="w-full justify-start text-left font-normal h-12"
                            >
                                <Users className="mr-2 h-4 w-4" />
                                {passengers}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[230px] p-4" align="start">
                            <div className="flex items-center justify-between">
                                <span>{language === 'fr' ? 'Passagers' : 'Passengers'}</span>
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="h-8 w-8"
                                        onClick={() => setPassengers(Math.max(1, passengers - 1))}
                                    >
                                        -
                                    </Button>
                                    <span className="w-8 text-center">{passengers}</span>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="h-8 w-8"
                                        onClick={() => setPassengers(Math.min(10, passengers + 1))}
                                    >
                                        +
                                    </Button>
                                </div>
                            </div>
                        </PopoverContent>
                    </Popover>
                </div>

                {/* Search Button */}
                <div className="md:col-span-2 flex items-end">
                    <Button
                        onClick={handleSearch}
                        disabled={!originCity || !destinationCity || !date}
                        className="w-full h-12 text-base"
                    >
                        <Search className="mr-2 h-5 w-5" />
                        {t('home.search.button')}
                    </Button>
                </div>
            </div>
        </div>
    );
}
