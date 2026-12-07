import React from 'react';
import PublicVerifyClient from '../../../components/PublicVerifyClient';

export const metadata = {
  title: 'Verify Asset Provenance | PINGWINS',
  description:
    'Verify authentic artwork provenance and gallery registration via PINGWINS Smart Tag ID.',
};

export default async function VerifyByIdPage({ params }) {
  const resolved = await params;
  const id = decodeURIComponent(resolved?.id || '');
  return <PublicVerifyClient initialId={id} />;
}
