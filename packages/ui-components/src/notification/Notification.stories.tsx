import { useState, type ReactNode } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';
import { createNotificationService } from '@lemuel-manske/services';

import { Button } from '../button';

import { Notification } from './Notification';
import { NotificationHost } from './NotificationHost';
import type { NotificationHostProps } from './types';

const meta = {
  title: 'Components/Notification',
  component: NotificationStory,
  tags: ['autodocs'],

  args: { placement: 'below' },
} satisfies Meta<typeof NotificationStory>;

type Story = StoryObj<typeof meta>;

function NotificationStory(props: Pick<NotificationHostProps, 'placement'>) {
  const [service] = useState(() => createNotificationService<ReactNode>());

  return (
    <>
      <Button
        type="button"
        onClick={() =>
          service.push({
            content: 'The graph expansion finished.',
          })
        }
      >
        <Button.Label>Push notification</Button.Label>
      </Button>

      <NotificationHost placement={props.placement} service={service} />
    </>
  );
}

export const Interactive: Story = {
  render: (args) => <NotificationStory {...args} />,
};

export const UpperLeft: Story = {
  args: { placement: 'upper-left' },
  render: (args) => <NotificationStory {...args} />,
};

export const LowerRight: Story = {
  args: { placement: 'lower-right' },
  render: (args) => <NotificationStory {...args} />,
};

export const Content: Story = {
  render: () => (
    <Notification durationMs={0}>
      The notification content can be arbitrary React content.
    </Notification>
  ),
};

export default meta;
