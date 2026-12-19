import portraitUrl from '../assets/pfp.jpeg'

// The outline and crop use the original photo's 1200 x 1600 coordinates.
export function Portrait() {
  return (
    <svg
      className="portrait"
      viewBox="220 296 704 840"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <clipPath id="upper-body">
          <path
            d="M462 446
              L463 424 461 405 460 395 461 376
              Q463 358 478 339 Q490 325 505 319
              L528 311 551 305 565 307 569 307 584 311
              Q602 319 619 335 L624 338
              Q643 356 648 378 L650 398 649 416 644 454
              Q657 453 657 466 Q658 485 647 500
              L642 512 636 517 632 526 625 533 618 537
              L616 546 624 547 653 579 672 601
              Q679 608 705 618 L740 634
              Q774 647 797 670 L815 685 Q821 690 827 711
              L852 790 875 866 897 941 912 991
              Q884 999 856 1009 Q863 1054 853 1106 L848 1136
              H762 Q768 1101 777 1067 L775 1023 764 1023
              Q772 1085 758 1136 H298
              Q291 1050 300 999 Q248 992 235 966
              Q232 962 239 945 L265 858 292 777 312 715 317 694
              L324 685 Q339 661 353 654
              Q365 647 399 634 L441 614 454 598 480 556
              L481 548 470 535 467 528 460 523 456 511
              L458 506 454 499 454 493 460 489
              Q451 465 456 451 Z"
          />
        </clipPath>
      </defs>
      <image
        href={portraitUrl}
        width="1200"
        height="1600"
        clipPath="url(#upper-body)"
      />
    </svg>
  )
}