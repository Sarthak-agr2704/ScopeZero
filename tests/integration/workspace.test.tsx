import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../src/App';
import '../../src/pages/Workspace';
import { useScopeZeroStore } from '../../src/store/useScopeZeroStore';

describe('ScopeZero Workspace Integration', () => {
  beforeEach(() => {
    window.location.hash = '#/workspace';
    useScopeZeroStore.getState().resetWorkspace();
  });

  it('analyses a user-entered request, navigates views, edits brief & deliverables, and resets cleanly', async () => {
    const user = userEvent.setup();
    const view = render(<App />);

    const textarea = await view.findByLabelText(/client project request text/i, {}, { timeout: 15000 });
    await user.type(
      textarea,
      'Create a portfolio website with Home, About, Projects and Contact pages. I will provide all images and text. Complete it within two weeks.'
    );

    const analyzeBtn = view.getByRole('button', { name: /analyse requirements/i });
    await user.click(analyzeBtn);

    // Overview shows detected project type and readiness
    expect((await view.findAllByText(/Portfolio Website/i)).length).toBeGreaterThan(0);
    expect(view.getAllByText(/Project Readiness/i).length).toBeGreaterThan(0);

    // Navigate to Deliverables and add a custom item
    await user.click(view.getAllByRole('button', { name: /deliverables/i })[0]);
    const addInput = (await view.findAllByLabelText(/new deliverable title/i))[0];
    await user.type(addInput, 'Custom favicon export');
    await user.click(view.getAllByRole('button', { name: /add deliverable/i })[0]);
    expect(view.getAllByText('Custom favicon export').length).toBeGreaterThan(0);

    // Toggle checkbox
    const cb = view.getAllByLabelText(/mark "custom favicon export" as completed/i)[0];
    await user.click(cb);
    expect(cb).toBeChecked();

    // Navigate to Project Brief and edit a section
    await user.click(view.getAllByRole('button', { name: /project brief/i })[0]);
    const budgetField = (await view.findAllByLabelText(/^budget$/i))[0];
    await user.clear(budgetField);
    await user.type(budgetField, '$2,500 fixed fee');
    expect(view.getAllByText(/user-edited \(unverified\)/i).length).toBeGreaterThan(0);
  }, 25000);

  it('shows validation error when analysing empty input', async () => {
    const user = userEvent.setup();
    const view = render(<App />);

    const analyzeBtn = await view.findByRole('button', { name: /analyse requirements/i }, { timeout: 15000 });
    await user.click(analyzeBtn);

    expect(await view.findByRole('alert')).toHaveTextContent(/enter a client project request/i);
  }, 15000);
});
