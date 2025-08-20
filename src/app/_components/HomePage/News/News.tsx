import React from 'react';
import { Box, Card, CardContent, Typography } from '@mui/material';
import NewsItem from '../_subcomponents/NewsItem/NewsItem';
import { articles } from '@/app/_constants/mockData';

const NewsColumn: React.FC = () => {
    ;

    const styles = {
        box: {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            height: '100%',
        },
        notice: {
            mb: '1.5rem',
            overflow: 'visible',
        },
        boxNews: {
            height: '100%',
        },
    };

    return (
        <Box sx={styles.box}>

            {/* <Card variant="blue" sx={styles.notice}>
                <CardContent>
                    <Typography variant="bodyBold">First Chapter is here!</Typography>
                    <Typography variant="body1">
                        We are excited to announce the implementation of the very first set: <i>First Chapter</i>! This marks an important milestone as we begin bringing official cards into the game and expanding the available card pool for all players.
                    </Typography>
                    <Typography variant="body1">
                        More cards and features will be added over time, so stay tuned for future updates as we continue to build and improve the platform.
                    </Typography>
                    <Typography variant="body1">
                        We appreciate your support and patience as we work to make <i>Ilumineers Arena</i> the best it can be!
                    </Typography>
                </CardContent>
            </Card> */}

            <Card variant="black" sx={styles.boxNews}>
                <Box>
                    <Typography variant="h2">
                        News
                    </Typography>
                </Box>
                <Box>
                    {articles.map((article, index) => (
                        <NewsItem article={article} key={index} />
                    ))}
                </Box>
            </Card>

        </Box>
    );
};

export default NewsColumn;
