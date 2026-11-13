// One shared destination per tutorial. Keep these URLs when language audio is added.
export type TutorialKind = 'nostalgia' | 'collections' | 'driveIn' | 'artistSpotlight' | 'playlist';
export type TutorialLanguage = 'en' | 'es' | 'ptbr';

export const tutorialUrls: Record<TutorialKind, string> = {
    nostalgia: 'https://www.youtube.com/watch?v=lMhO5zHZOnA',
    collections: 'https://www.youtube.com/watch?v=BNI2_uJUS9Y',
    driveIn: 'https://www.youtube.com/watch?v=StCG6HeovyM',
    artistSpotlight: 'https://www.youtube.com/watch?v=9RF8vypvPEs',
    playlist: 'https://www.youtube.com/playlist?list=PLUcDyJ1li4bc'
};

export const tutorialCopy = {
    en: { watch: 'Watch tutorial — English', playlist: 'Video tutorials — English', newTab: 'Opens YouTube in a new tab' },
    es: { watch: 'Ver tutorial — inglés', playlist: 'Tutoriales en video — inglés', newTab: 'Abre YouTube en una pestaña nueva' },
    ptbr: { watch: 'Assistir tutorial — inglês', playlist: 'Tutoriais em vídeo — inglês', newTab: 'Abre o YouTube em uma nova aba' }
} satisfies Record<TutorialLanguage, { watch: string; playlist: string; newTab: string }>;
