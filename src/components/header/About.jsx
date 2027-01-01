import { useModalData } from "./ModalContext";

function About() {

   const { dispatch, state: { currentModal } } = useModalData();

   if (currentModal !== "About") {
      return <></>
   }

   return (
      <div className="modal-background p-3 pointer-events-none" >
         <div className="pointer-events-auto modal max-w-screen-xs w-full mx-auto top-20 relative rounded-sm" role="dialog" aria-modal="true">
            <div className="bg-custom-bg border border-custom-mg p-6 rounded">
               <div className="flex items-center justify-center mb-6">
                  <div className="flex-1 pl-7">
                     <h2 className="text-sm text-center uppercase text-custom-line font-semibold tracking-widest">Che cos’è Heardle Italia?</h2>
                  </div>
                  <div className="justify-self-end flex">
                     <button autoFocus="" className="border-none text-custom-mg" type="button" aria-label="Kapat" title="Kapat"
                        onClick={() => { dispatch({ type: 'Reset' }) }}>
                        <svg className="w-7 h-7" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                           fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                           <line x1="18" y1="6" x2="6" y2="18"></line>
                           <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                     </button>
                  </div>
               </div>
               <div className="text-center">
                  <p className="mb-3">Heardle Italia è una pagina di giochi musicali: ascolta brevi estratti e prova a riconoscere le canzoni.</p>
                  <p className="mb-3">Puoi giocare alla canzone del giorno, mettere i brani in ordine cronologico con “Ordine nel tempo” e scoprire nuove modalità in arrivo.</p>
                  <p className="mb-3">Nella sfida giornaliera gli estratti diventano via via più lunghi: indovina il brano nel minor numero di tentativi e torna ogni giorno per una nuova canzone.</p>
                  <p className="mb-3">Scala la classifica settimanale e conquista il podio per vedere il tuo nome immortalato sul nostro
                     <a href="https://twitter.com/HeardleIta" className="text-blue-300" target="_blank" rel="noreferrer"> Twitter</a>.
                  </p>
               </div>
            </div>
         </div>
      </div>
   );
}

export default About;
