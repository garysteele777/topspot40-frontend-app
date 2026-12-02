import type {MusicDocuseriesCollection} from './types';
import type {Language} from '$lib/types/playback';

type CollectionCopy = {name: string; description: string};
const collections: Record<string, Record<'es' | 'ptbr', CollectionCopy>> = {
    history_eras: {
        es: {name: 'Historia y épocas', description: 'Docuseries sobre décadas y épocas de la música.'},
        ptbr: {name: 'História e épocas', description: 'Docusséries sobre décadas e épocas da música.'}
    },
    movements_revolutions: {
        es: {name: 'Movimientos y revoluciones', description: 'Docuseries sobre movimientos musicales que cambiaron la cultura.'},
        ptbr: {name: 'Movimentos e revoluções', description: 'Docusséries sobre movimentos musicais que mudaram a cultura.'}
    },
    legends_rivalries: {
        es: {name: 'Leyendas y rivalidades', description: 'Docuseries sobre grandes debates, rivalidades y leyendas de la música.'},
        ptbr: {name: 'Lendas e rivalidades', description: 'Docusséries sobre grandes debates, rivalidades e lendas da música.'}
    },
    songs_stories: {
        es: {name: 'Canciones e historias', description: 'Docuseries sobre canciones, sus letras y las historias detrás de ellas.'},
        ptbr: {name: 'Músicas e histórias', description: 'Docusséries sobre músicas, suas letras e as histórias por trás delas.'}
    },
    mysteries_tragedies: {
        es: {name: 'Misterios y tragedias', description: 'Docuseries sobre misterios, pérdidas, leyendas y tragedias de la música.'},
        ptbr: {name: 'Mistérios e tragédias', description: 'Docusséries sobre mistérios, perdas, lendas e tragédias da música.'}
    },
    modern_music_revolutions: {
        es: {name: 'Revoluciones de la música moderna', description: 'Docuseries sobre movimientos musicales modernos y su influencia mundial.'},
        ptbr: {name: 'Revoluções da música moderna', description: 'Docusséries sobre movimentos musicais modernos e sua influência mundial.'}
    },
    people_behind_the_music: {
        es: {name: 'Quienes hicieron la música', description: 'Conoce a locutores, productores, representantes, técnicos e inventores que dieron forma a la música popular.'},
        ptbr: {name: 'Quem fez a música acontecer', description: 'Conheça locutores, produtores, empresários, técnicos e inventores que ajudaram a moldar a música popular.'}
    },
    mexico_border: {
        es: {name: 'México y la frontera', description: 'La historia musical de México y la región fronteriza.'},
        ptbr: {name: 'México e a fronteira', description: 'A história musical do México e da região de fronteira.'}
    },
    latin_america_and_caribbean: {
        es: {name: 'América Latina y el Caribe', description: 'Descubre la música de América Latina y el Caribe y cómo llegó a escucharse en todo el mundo.'},
        ptbr: {name: 'América Latina e Caribe', description: 'Conheça a música da América Latina e do Caribe e descubra como ela ganhou o mundo.'}
    },
    brazil_and_new_global_sounds: {
        es: {name: 'Brasil y los nuevos sonidos globales', description: 'Docuseries sobre la música brasileña y los nuevos sonidos que conectan al público de todo el mundo.'},
        ptbr: {name: 'Brasil e os novos sons do mundo', description: 'Docusséries sobre a música brasileira e os novos sons que conectam públicos pelo mundo.'}
    },
    beyond_the_music: {
        es: {name: 'Más allá de la música', description: 'Cómo la música, el sonido y el silencio influyen en el cerebro, el cuerpo y nuestras experiencias.'},
        ptbr: {name: 'Além da música', description: 'Como a música, o som e o silêncio influenciam o cérebro, o corpo e nossas experiências.'}
    },
    musical_instruments: {
        es: {name: 'Instrumentos que cambiaron la música', description: 'Los instrumentos y las tecnologías que crearon sonidos conocidos.'},
        ptbr: {name: 'Instrumentos que mudaram a música', description: 'Os instrumentos e as tecnologias que criaram sons familiares.'}
    },
    modern_music_listening: {
        es: {name: 'La música moderna y cómo la escuchamos', description: 'Las tecnologías y tendencias que transforman la música de hoy.'},
        ptbr: {name: 'A música moderna e como a ouvimos', description: 'As tecnologias e tendências que estão transformando a música de hoje.'}
    },
    foundations_technology_events: {
        es: {name: 'Orígenes, tecnología y acontecimientos', description: 'Movimientos pioneros, centros de grabación, tecnologías y acontecimientos históricos.'},
        ptbr: {name: 'Origens, tecnologia e acontecimentos', description: 'Movimentos pioneiros, centros de gravação, tecnologias e acontecimentos marcantes.'}
    }
};

export const docuseriesCatalogText = {
    en: {label: 'Music Docuseries', selected: 'Selected Music Docuseries Collection', available: 'Available stories and episodes',
        series: 'A TopSpot40 documentary series', regional: 'Influential regional music', story: 'Story', lengths: {feature: 'Feature', standard: 'Standard', short: 'Short'},
        more: (count: number) => `+${count} more`, stories: (count: number) => `${count} ${count === 1 ? 'story' : 'stories'}`},
    es: {label: 'Docuseries musicales', selected: 'Colección de docuseries musicales seleccionada', available: 'Historias y episodios disponibles',
        series: 'Una serie documental de TopSpot40', regional: 'Música regional que dejó huella', story: 'Historia', lengths: {feature: 'Reportaje', standard: 'Estándar', short: 'Breve'},
        more: (count: number) => `+${count} más`, stories: (count: number) => `${count} ${count === 1 ? 'historia' : 'historias'}`},
    ptbr: {label: 'Docusséries musicais', selected: 'Coleção de docusséries musicais selecionada', available: 'Histórias e episódios disponíveis',
        series: 'Uma série documental do TopSpot40', regional: 'Música regional que marcou época', story: 'História', lengths: {feature: 'Reportagem', standard: 'Padrão', short: 'Curta'},
        more: (count: number) => `Mais ${count}`, stories: (count: number) => `${count} ${count === 1 ? 'história' : 'histórias'}`}
} as const;

export function docuseriesCollectionCopy(collection: MusicDocuseriesCollection, language: Language): CollectionCopy | undefined {
    return language === 'en' ? undefined : collections[collection.slug]?.[language];
}
