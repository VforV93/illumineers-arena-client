'use client';

import React, { useState } from 'react';
import { Box, Typography, Popover } from '@mui/material';
import { TITLE, SUBTITLE } from '@/app/_utils/commonStrings';
// import { s3ImageURL } from '@/app/_utils/s3Utils';

const BETA_DISCLAIMER = 'This is a beta version of the software. You may experience some slowdowns and unexpected disconnections. Your feedback helps us improve.';

const LorcanaBanner: React.FC = () => {
    const [betaAnchor, setBetaAnchor] = useState<HTMLElement | null>(null);

    const openBeta = (e: React.MouseEvent<HTMLElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setBetaAnchor(e.currentTarget);
    };
    const closeBeta = () => setBetaAnchor(null);
    const styles = {
        titleheader: { 
            fontSize: '2.75rem', 
            fontWeight: 700, 
            letterSpacing: '-0.02em',
            textShadow: '0 2px 8px rgb(255 222 109 / 65%), 0 0 1px rgba(0, 0, 0, 0.5)',
            marginBottom: '5px' 
        },
        subheader: { 
            marginBottom: 0, 
        },
        bannerContainerStyle: {
            position: 'absolute',
            height: '316px',
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            padding: '0 2%',
            zIndex: -1,
            overflow: 'hidden',
        },
        textBoxStyle: {
            position: 'absolute',
            top: 0,
            margin: '2rem 0 0 1rem',
            // width: '20%',
            zIndex: 10,
        },
        homeBanner: {
            width: 'calc(100% - 240px)',
            minWidth: '400px',
            height: '100%',
            position: 'absolute',
            top: 0,
            right: 0,
            zIndex: -1,
            mask: 'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 50%, rgba(0,0,0,0) 100%) 100% 50% / 100% 100% repeat-x',
            display: 'flex',
        },
        banner: {
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            clipPath: 'polygon(150px 0, 100% 0, calc(100% - 150px) 326px, 0% 326px)',
            flex: 1,
        },
        block1: {
            // backgroundImage: `url(${s3ImageURL('ui/han-banner.webp')})`,
            backgroundImage: 'url(\'/lorcana/banner/banner1.webp\')',
            marginRight: '-152px',
            '@media (max-width:800px)': { marginRight: 0 },
        },
        block2: {
            // backgroundImage: `url(${s3ImageURL('ui/boba2-banner.webp')})`,
            backgroundImage: 'url(\'/lorcana/banner/banner2.webp\')',
            '@media (max-width:1200px)': { marginLeft: '-2px' },
            '@media (max-width:800px)': { display: 'none' },
        },
        block3: {
            // backgroundImage: `url(${s3ImageURL('ui/vader-banner.webp')})`,
            backgroundImage: 'url(\'/lorcana/banner/banner3.webp\')',
            marginLeft: '-152px',
            '@media (max-width:1200px)': { display: 'none' },
        },
        block4: {
            // backgroundImage: `url(${s3ImageURL('ui/wedge-banner.webp')})`,
            backgroundImage: 'url(\'/lorcana/banner/banner4.webp\')',
            marginLeft: '-152px',
            '@media (max-width:1600px)': { display: 'none' },
        },
    };

    return (
        <>
            <Box sx={styles.bannerContainerStyle}>
                <Box sx={styles.homeBanner}>
                    <Box sx={[styles.banner, styles.block1]} />
                    <Box sx={[styles.banner, styles.block2]} />
                    <Box sx={[styles.banner, styles.block3]} />
                    <Box sx={[styles.banner, styles.block4]} />
                </Box>
            </Box>
            {/* Text + Beta in a separate layer so it sits above page content and receives pointer events */}
            <Box sx={{ ...styles.textBoxStyle, zIndex: 10, pointerEvents: 'auto' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap', mb: 0.5 }}>
                    <Typography variant="h1" sx={styles.titleheader}>{TITLE}</Typography>
                    <Box
                        component="span"
                        role="button"
                        tabIndex={0}
                        onClick={openBeta}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setBetaAnchor(e.currentTarget); } }}
                        sx={{
                            fontSize: '0.65rem',
                            fontWeight: 700,
                            color: 'rgba(255,200,100,0.95)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.08em',
                            px: 0.75,
                            py: 0.25,
                            borderRadius: '0.25rem',
                            border: '1px solid rgba(255,200,100,0.5)',
                            backgroundColor: 'rgba(0,0,0,0.65)',
                            cursor: 'pointer',
                        }}
                    >
                        Beta version
                    </Box>
                    <Popover
                        open={Boolean(betaAnchor)}
                        anchorEl={betaAnchor}
                        onClose={closeBeta}
                        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                        slotProps={{
                            paper: {
                                sx: {
                                    // maxWidth: 420,
                                    p: 1.5,
                                    backgroundColor: 'rgba(30,30,30,0.98)',
                                    color: 'rgba(255,255,255,0.9)',
                                    border: '1px solid rgba(255,255,255,0.15)',
                                },
                            },
                        }}
                    >
                        {BETA_DISCLAIMER}
                    </Popover>
                </Box>
                <Typography variant="body1">{SUBTITLE}</Typography>
            </Box>
        </>
    );
};

export default LorcanaBanner;
