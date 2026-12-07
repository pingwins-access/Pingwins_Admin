import React, { Suspense } from 'react';
import PublicVerifyClient from '../../components/PublicVerifyClient';

export const metadata = {
  title: 'Verify Asset Provenance | PINGWINS',
  description:
    'Verify authentic artwork provenance and gallery registration via PINGWINS Smart Tag ID.',
};

async function VerifyWithParams({ searchParams }) {
  const params = await searchParams;
  const id = typeof params?.id === 'string' ? params.id : '';
  return <PublicVerifyClient initialId={id} />;
}

export default function VerifyPage({ searchParams }) {
  return (
    <Suspense fallback={<PublicVerifyClient initialId="" />}>
      <VerifyWithParams searchParams={searchParams} />
    </Suspense>
  );
}
