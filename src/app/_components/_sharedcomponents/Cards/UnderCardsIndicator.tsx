import React, { useCallback } from 'react';
import { Box, Typography } from '@mui/material';
import { lorcanaNumberFont } from '@/app/lorcanaNumberFont';
import { BlackTooltip } from './BlackTooltip';

export interface UnderCardsIndicatorProps {
    count: number;
    onClick: (event: React.MouseEvent<HTMLElement>) => void;
    zone?: string;
    selectable?: boolean;
    /** Default `overlay`: absolute on card art. `inline`: panel / flex row (no absolute offsets). */
    layout?: 'overlay' | 'inline';
    position?: 'right-start' | 'right-end' | 'left-start' | 'left-end' | 'top' | 'bottom' | 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';
}

const UnderCardsIndicator: React.FC<UnderCardsIndicatorProps> = ({
    count,
    onClick,
    zone = '',
    selectable = false,
    layout = 'overlay',
    position = 'right-start',
}) => {

    const color = selectable ? 'rgb(165, 245, 100)' : 'black';

    const svgContent = useCallback(() => `
    <svg viewBox="200 200 720 528" id="svgContainer" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="shadow3">
          <feDropShadow dx="0" dy="0" stdDeviation="10" flood-color="${color}" />
        </filter>
      </defs>
      <path
        stroke="black"
        stroke-width="${selectable ? '12' : '0'}"
        fill="${selectable ? color :'#f8e4a4'}"
        fill-rule="evenodd"
        filter="url(#shadow3)"
        d="M 768.097 261.564 C 740.090 287.689, 717.655 299.343, 675 309.926 C 663.725 312.724, 650.675 316.153, 646 317.546 C 635.200 320.766, 618.598 324.613, 604.500 327.163 C 589.941 329.796, 556.086 330.519, 541 328.519 C 526.274 326.567, 492.506 319.584, 480 315.905 C 467.947 312.360, 424.980 296.525, 420.500 293.978 C 408.034 286.890, 406.496 285.801, 399.612 279.192 C 392.300 272.174, 388.980 266.191, 386.580 255.709 C 385.804 252.318, 384.007 253.078, 383.981 256.809 C 383.939 262.860, 378.214 281.359, 371.079 298.500 C 368.789 304, 364.188 315.700, 360.853 324.500 C 357.519 333.300, 352.281 345.225, 349.213 351 C 346.146 356.775, 343.045 362.625, 342.324 364 C 341.603 365.375, 341.010 367.098, 341.006 367.828 C 340.991 371.086, 352.734 392.152, 358.603 399.395 C 365.304 407.665, 366.804 411.036, 362.840 408.914 C 360.513 407.669, 346.087 394.095, 337.159 384.750 C 334.137 381.587, 331.393 379, 331.060 379 C 330.727 379, 329.576 380.688, 328.502 382.750 C 323.932 391.525, 303.491 416.766, 293.662 425.771 C 291.098 428.119, 289 430.670, 289 431.438 C 289 432.206, 291.725 434.654, 295.055 436.878 C 308.331 445.743, 314.257 450.680, 317.514 455.588 C 319.381 458.400, 324.754 464.761, 329.453 469.722 C 342.998 484.022, 351.953 495.381, 350.682 496.651 C 349.967 497.367, 339.129 491.751, 324.612 483.143 C 315.605 477.801, 310.010 473.693, 306.035 469.500 C 302.906 466.200, 297.600 460.581, 294.242 457.014 C 290.885 453.447, 287.828 450.839, 287.449 451.218 C 286.007 452.660, 284.031 463.784, 284.023 470.500 C 284.019 474.350, 284.507 480.425, 285.108 484 C 285.709 487.575, 286.269 495.602, 286.353 501.839 C 286.520 514.302, 286.002 513.152, 294.422 519.764 C 296.008 521.009, 297.015 522.319, 296.659 522.674 C 296.107 523.226, 291.271 522.037, 287.338 520.381 C 286.486 520.022, 286.220 523.427, 286.338 533.196 C 286.427 540.513, 286.275 547.104, 286 547.842 C 285.607 548.898, 287.642 549.248, 295.521 549.481 C 310.320 549.920, 328.567 555.363, 344.838 564.192 C 347.952 565.882, 356.350 570.394, 363.500 574.219 C 370.650 578.043, 378.975 582.867, 382 584.937 C 402.336 598.856, 407.969 602.345, 419.927 608.425 C 427.297 612.173, 440.791 617.841, 449.913 621.021 C 459.036 624.201, 472.350 628.845, 479.500 631.342 C 507.235 641.028, 525.449 645.122, 542.500 645.504 C 549.360 645.658, 556.699 646.523, 562 647.802 C 572.286 650.285, 596.670 652.427, 605.838 651.653 C 609.502 651.343, 616.550 650.830, 621.500 650.513 C 626.450 650.195, 633.200 649.721, 636.500 649.459 C 639.800 649.196, 649.025 648.534, 657 647.988 C 674.526 646.788, 684.428 645.518, 697 642.856 C 706.462 640.854, 717.154 638.066, 717.883 637.411 C 718.094 637.222, 716.856 635.461, 715.133 633.499 C 712.552 630.559, 712 629.084, 712 625.125 C 712 614.587, 723.513 599.197, 734.459 595.101 C 741.684 592.398, 751.271 592.361, 760.500 595 C 764.346 596.100, 767.780 597, 768.130 597 C 768.480 597, 768.129 595.151, 767.350 592.891 C 764.858 585.656, 766.901 583.705, 778.238 582.491 C 795.957 580.594, 821.580 589.777, 845.718 606.675 C 851.522 610.739, 856.486 613.848, 856.749 613.585 C 857.647 612.686, 852.965 599.065, 848.392 589.275 C 834.361 559.233, 822.405 525.090, 818.098 502.766 C 815.554 489.581, 813.615 467.624, 814.232 458.996 L 814.714 452.269 800.321 447.981 C 792.405 445.622, 785.692 443.311, 785.405 442.846 C 785.117 442.381, 791.996 441.994, 800.691 441.986 C 809.386 441.979, 817.513 441.701, 818.750 441.370 C 821.749 440.566, 821.645 438.342, 818.070 426.888 C 814.290 414.774, 812.771 404.550, 813.874 398.646 C 814.345 396.126, 814.538 393.871, 814.303 393.637 C 814.069 393.402, 811.945 394.289, 809.585 395.608 C 803.910 398.780, 791.535 401.875, 781.554 402.618 C 775.623 403.060, 768.229 402.509, 753.500 400.528 C 720.523 396.092, 700.172 392.364, 701.654 391.032 C 702.119 390.613, 710.375 389.732, 720 389.073 C 750.643 386.976, 778.658 383.961, 791 381.433 C 803.230 378.928, 814.406 375.908, 815.836 374.721 C 817.933 372.981, 816.701 369.362, 808.207 352.295 C 803.884 343.608, 798.647 332, 796.570 326.500 C 794.493 321, 791.689 313.659, 790.340 310.187 C 784.108 294.154, 780.883 271.879, 782.864 258.559 C 784.200 249.577, 784.258 247.978, 783.250 248.065 C 782.837 248.101, 776.019 254.175, 768.097 261.564"
      />
    </svg>
    `, [color, selectable]);


    const isLocation = zone === 'location';

    const underCardIconStyles =
        layout === 'inline'
            ? {
                  position: 'relative' as const,
                  width: '2.75rem',
                  bottom: 'auto',
                  right: 'auto',
                  left: 'auto',
                  aspectRatio: '41 / 30',
                  backgroundSize: 'contain',
                  backgroundRepeat: 'no-repeat',
                  backgroundImage: `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgContent())}")`,
                  zIndex: 5,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  containerType: 'size' as const,
                  borderRadius: '0.5rem',
                  flexShrink: 0,
                  filter: selectable
                      ? 'drop-shadow(0 0 3px #72F979)'
                      : 'none',
              }
            : {
                  position: 'absolute' as const,
                  width: isLocation ? '18%' : '35%',
                  bottom: '-5%',
                  right: isLocation ? '8%' : 'auto',
                  left: isLocation ? 'auto' : '-4%',
                  aspectRatio: '41 / 30',
                  backgroundSize: 'contain',
                  backgroundRepeat: 'no-repeat',
                  backgroundImage: `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgContent())}")`,
                  zIndex: 5,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  containerType: 'size' as const,
                  borderRadius: '0.5rem',
                  filter: selectable
                      ? 'drop-shadow(0 0 3px #72F979)'
                      : 'none',
              };

    const underCardNumberStyles = {
        fontSize: '30cqw',
        height: '50%',
        fontWeight: 700,
        color: 'black',
        textShadow: '0px 0px 3px white',
        fontFamily: `${lorcanaNumberFont.style.fontFamily} !important`,
    };

    const tooltipTitle = `${count} card${count > 1 ? 's' : ''} under`;

    return (
        <BlackTooltip title={tooltipTitle} placement={position}>
            <Box sx={underCardIconStyles} onClick={onClick}>
                <Typography sx={underCardNumberStyles}>{count}</Typography>
            </Box>
        </BlackTooltip>
    );
};

export default UnderCardsIndicator;
