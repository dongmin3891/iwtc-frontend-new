import ManageForm from './ManageForm';

export default async function ManagePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    return <ManageForm routeId={id} />;
}
