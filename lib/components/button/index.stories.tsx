import type { Meta, StoryObj } from "@storybook/react-vite";

import { Button } from ".";
import { RiBox1Line } from "@remixicon/react";

const meta = {
  title: "Button",
  component: Button,
  parameters: { layout: "centered" },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Button {...args}>
      <RiBox1Line size={16} />
      Hello World
    </Button>
  ),
};
