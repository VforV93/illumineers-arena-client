import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Divider } from '@mui/material';
import MuiLink from '@mui/material/Link';
import PreferenceButton from '@/app/_components/_sharedcomponents/Preferences/_subComponents/PreferenceButton';
import BugReportDialog from '@/app/_components/_sharedcomponents/Preferences/_subComponents/BugReportDialog';
import { DISCORD_LINK } from '@/app/_utils/commonStrings';

function BugReport() {
    const [bugReportOpen, setBugReportOpen] = useState<boolean>(false);

    const styles = {
        typographyContainer: {
            mb: '0.5rem',
        },
        functionContainer: {
            mb: '0px',
        },
        typeographyStyle: {
            ml: '2rem',
            color: '#878787',
            lineHeight: '15.6px',
            size: '13px',
            weight: '500',
        },
        contentContainer: {
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
        },
    };

    const handleOpenBugReport = () => {
        setBugReportOpen(true);
    };

    const handleCloseBugReport = () => {
        setBugReportOpen(false);
    };

    return (
        <>
            <Box sx={styles.functionContainer}>
                <Typography sx={styles.typographyContainer} variant={'h3'}>
                    Thanks for playing
                </Typography>
                <Divider sx={{ mb: '20px' }} />
                <Typography sx={styles.typeographyStyle}>
                    If you run into any issues, please let us know in
                    <MuiLink
                        href={DISCORD_LINK}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{ ml: '4px' }}
                    >
                        Discord
                    </MuiLink>
                    . Thanks!
                </Typography>
                <Box sx={{ ...styles.contentContainer, mb: '20px' }}>
                    <PreferenceButton
                        variant={'standard'}
                        text={'Report Bug'}
                        buttonFnc={handleOpenBugReport}
                    />
                    <Typography sx={styles.typeographyStyle}>
                        Report a bug to the developer team.
                    </Typography>
                </Box>
            </Box>
            <BugReportDialog open={bugReportOpen} onClose={handleCloseBugReport} />
        </>
    );
}

export default BugReport;
