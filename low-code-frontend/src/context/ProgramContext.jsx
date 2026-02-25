import { createContext, useContext } from 'react';

export const ProgramContext = createContext(null);

/** Use this inside any ProgramNode / DropZone component */
export const useProgram = () => useContext(ProgramContext);
