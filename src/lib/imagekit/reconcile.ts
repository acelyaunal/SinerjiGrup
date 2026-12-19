type MediaReference = { provider_id: string; storage_path: string };
export type ProviderObject = { fileId: string; filePath: string };

const stagingPath = /^\/staging\/properties\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(?:webp|mp4)$/;

export function reconcilePrivateMedia(objects: readonly ProviderObject[], records: readonly MediaReference[]) {
  const staging = objects.filter(object => stagingPath.test(object.filePath));
  const registered = records.filter(record => stagingPath.test(record.storage_path));
  const providerIds = new Set(staging.map(object => object.fileId));
  const registeredIds = new Set(registered.map(record => record.provider_id));
  // Report only. A snapshot cannot distinguish a pending upload from an orphan.
  return {
    unregistered: staging.filter(object => !registeredIds.has(object.fileId)),
    missingAtProvider: registered.filter(record => !providerIds.has(record.provider_id)),
  };
}
