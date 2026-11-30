import PlayClear from './PlayClear';

export default async function PlayClearPage({ params }: { params: Promise<{ id: string[] }> }) {
    const { id } = await params;
    return <PlayClear id={id} />;
}
