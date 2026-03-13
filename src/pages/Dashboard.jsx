import React from 'react';
import { Card, Row, Col, Statistic, Progress, Image, Space } from 'antd';
import { TeamOutlined, FireOutlined, StarOutlined } from '@ant-design/icons';

const Dashboard = () => {
    return (
        <div>
            <h2>Trang chủ</h2>
            <Row gutter={[16, 16]}>
                <Col span={8}>
                    <Card hoverable>
                        <Statistic
                            title="Leader"
                            value={10}
                            prefix={<TeamOutlined style={{ color: '#1890ff' }} />}
                            valueStyle={{ color: '#1890ff', fontWeight: 'bold' }}
                        />
                    </Card>
                </Col>
                <Col span={8}>
                    <Card hoverable>
                        <Statistic
                            title="Chất lượng"
                            value={100}
                            suffix="%"
                            prefix={<FireOutlined style={{ color: '#ff4d4f' }} />}
                            valueStyle={{ color: '#ff4d4f', fontWeight: 'bold' }}
                        />
                        <Progress
                            percent={100}
                            showInfo={false}
                            strokeColor={{ '0%': '#ff4d4f', '100%': '#ff7875' }}
                            style={{ marginTop: 8 }}
                        />
                    </Card>
                </Col>
                <Col span={8}>
                    <Card 
                        hoverable
                        style={{ overflow: 'hidden' }}
                    >
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <Statistic
                                title="Đánh Giá"
                                value={5}
                                prefix={<StarOutlined style={{ color: '#faad14' }} />}
                                suffix=""
                                valueStyle={{ color: '#faad14', fontWeight: 'bold' }}
                            />
                            
                            <div style={{ marginTop: 16, textAlign: 'center' }}>
                                <Image
                                    src="data:image/png;base64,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"
                                    alt="Social Credit"
                                    preview={false}
                                    style={{ 
                                        maxWidth: '100%', 
                                        maxHeight: '120px',
                                        objectFit: 'contain',
                                        borderRadius: '4px'
                                    }}
                                />
                            </div>
                        </div>
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default Dashboard;