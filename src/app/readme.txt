src/app kaustas tekitame iga lehe jaoks eraldi kausta. Nii oskab rakendus tekitada õige URL-i.

Näiteks kui tahame luua blackjacki lehe siis teeme "app" kausta eraldi kausta "blackjack". Tähtis on jälgida
ka seda, et kausta nimed algaksid väikse algustähega. Iga kausta sisse teeme eraldi page.tsx faili. Olenemata
sellest, mis lehe nime sa tahad on alati "page.tsx" see, mida programm otsib, et tekitada leht. Reaalse URL-i
loob ikkagi see kausta nimi väikse algustähega.