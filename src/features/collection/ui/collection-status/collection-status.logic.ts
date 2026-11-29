import { useEffect, useState } from 'react';
import { collectionState, flushCollection, loadCollection } from '../../model/collection';

export function useCollectionStatus() {
  const [state, setState] = useState(collectionState);
  useEffect(() => {
    const update = () => setState(collectionState());
    window.addEventListener('sp-collection', update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener('sp-collection', update);
      window.removeEventListener('storage', update);
    };
  }, []);
  const retry = () => flushCollection().then(() => loadCollection()).catch(() => {});
  return { ...state, retry };
}
